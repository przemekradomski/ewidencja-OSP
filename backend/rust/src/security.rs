use base64::{
    Engine as _,
    engine::general_purpose::{
        STANDARD_NO_PAD,
        URL_SAFE_NO_PAD
    }
};
use chrono::Utc;
use hmac::{
    Hmac,
    Mac
};
use pbkdf2::pbkdf2_hmac;
use rand::{
    TryRngCore,
    rngs::OsRng
};
use serde_json::{
    Value,
    json
};
use sha2::Sha256;
use uuid::Uuid;
use axum::http::{
    HeaderMap,
    StatusCode,
    header
};
use crate::errors::{
    ApiResult,
    ApiError,
    bad,
    unauthorized
};
type HmacSha256 = Hmac<Sha256>;
const TOKEN_SECONDS: i64 = 3600;
pub(crate) fn new_hash(password:&str)->ApiResult<String>{
    if !(12..=72).contains(&password.chars().count()){
        return Err(bad("Hasło musi mieć od 12 do 72 znaków."));
    }
    let mut salt=[0u8;16];
    OsRng.try_fill_bytes(&mut salt).map_err(|_|ApiError(StatusCode::INTERNAL_SERVER_ERROR, "Nie udało się utworzyć hasła.".into()))?;
    let mut key=[0u8;32];
    pbkdf2_hmac::<Sha256>(password.as_bytes(), &salt, 600_000, &mut key);
    let salt=STANDARD_NO_PAD.encode(salt);
    let key=STANDARD_NO_PAD.encode(key);
    Ok(format!("pbkdf2-sha256$600000${}${}", salt, key))
}
pub(crate) fn verify_password(password:&str, encoded:&str)->bool{
    if encoded.starts_with("$2") {
        return bcrypt::verify(password, encoded).unwrap_or(false);
    }
    let p:Vec<_>=encoded.split('$').collect();
    if p[0]!="pbkdf2-sha256" {
        return false;
    }
    let (salt_part, key_part)=if p.len()==4 {
        (p[2], p[3])
    }else if p.len()==5 && p[3].is_empty(){
        // The earlier Kotlin encoder wrote an extra separator before the derived key.
        (p[2], p[4])
    }else{
        return false;
    };
    let iterations=match p[1].parse::<u32>() {
        Ok(n) if (100_000..=2_000_000).contains(&n)=>n,
        _=>return false
    };
    let (Ok(salt), Ok(expected))=(STANDARD_NO_PAD.decode(salt_part), STANDARD_NO_PAD.decode(key_part)) else{
        return false
    };
    if salt.len()!=16 || expected.len()!=32{
        return false;
    }
    let mut actual=[0u8;32];
    pbkdf2_hmac::<Sha256>(password.as_bytes(), &salt, iterations, &mut actual);
    subtle::ConstantTimeEq::ct_eq(actual.as_slice(), expected.as_slice()).into()
}
pub(crate) fn issue_token(key:&[u8], id:Uuid, email:&str)->ApiResult<(String, i64)>{
    let now=Utc::now().timestamp();
    let head=URL_SAFE_NO_PAD.encode(r#"{"alg":"HS256","typ":"JWT"}"#);
    let payload=URL_SAFE_NO_PAD.encode(serde_json::to_vec(&json!({
        "iss":"osp-api", "sub":email, "uid":id, "iat":now, "exp":now+TOKEN_SECONDS
    })).map_err(|_|bad("Nie udało się utworzyć tokenu."))?);
    let body=format!("{head}.{payload}");
    let mut mac=HmacSha256::new_from_slice(key).map_err(|_|bad("Nieprawidłowy klucz tokenu."))?;
    mac.update(body.as_bytes());
    Ok((format!("{body}.{}", URL_SAFE_NO_PAD.encode(mac.finalize().into_bytes())), TOKEN_SECONDS))
}
pub(crate) fn auth(headers:&HeaderMap, key:&[u8])->ApiResult<Uuid>{
    let token=headers.get(header::AUTHORIZATION).and_then(|v|v.to_str().ok()).and_then(|v|v.strip_prefix("Bearer ")).ok_or_else(||unauthorized("Brak tokenu Bearer."))?;
    let p:Vec<_>=token.split('.').collect();
    if p.len()!=3{
        return Err(unauthorized("Nieprawidłowy token."));
    }
    let mut mac=HmacSha256::new_from_slice(key).map_err(|_|unauthorized("Nieprawidłowy token."))?;
    mac.update(format!("{}.{}", p[0], p[1]).as_bytes());
    let sig=URL_SAFE_NO_PAD.decode(p[2]).map_err(|_|unauthorized("Nieprawidłowy token."))?;
    mac.verify_slice(&sig).map_err(|_|unauthorized("Nieprawidłowy token."))?;
    let claims:Value=serde_json::from_slice(&URL_SAFE_NO_PAD.decode(p[1]).map_err(|_|unauthorized("Nieprawidłowy token."))?).map_err(|_|unauthorized("Nieprawidłowy token."))?;
    if claims["iss"]!="osp-api" || claims["exp"].as_i64().unwrap_or(0)<=Utc::now().timestamp(){
        return Err(unauthorized("Token wygasł."));
    }
    Uuid::parse_str(claims["uid"].as_str().unwrap_or("")).map_err(|_|unauthorized("Nieprawidłowy token."))
}
