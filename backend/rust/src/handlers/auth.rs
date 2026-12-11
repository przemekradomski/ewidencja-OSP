use axum::{
    Json,
    extract::State,
    http::{
        HeaderMap,
        StatusCode
    }
};
use serde_json::{
    Value,
    json
};
use sqlx::Row;
use uuid::Uuid;
use crate::{
    app_state::App,
    errors::{
        ApiResult,
        ApiError,
        db_error,
        bad,
        unauthorized
    },
    models::*,
    repository::{
        assign,
        valid_text
    },
    security::{
        auth,
        issue_token,
        new_hash,
        verify_password
    }
};
pub(crate) async fn response_auth(app:&App, user_id:Uuid, email:&str, full_name:&str)->ApiResult<Json<Value>>{
    let (token, expires)=issue_token(&app.jwt_key, user_id, email)?;
    Ok(Json(json!({
        "accessToken":token, "tokenType":"Bearer", "expiresIn":expires, "user":{
            "id":user_id, "email":email, "fullName":full_name
        }
    })))
}
pub(crate) async fn bootstrap(State(a):State<App>, Json(i):Json<Bootstrap>)->ApiResult<Json<Value>>{
    if a.bootstrap_key.is_empty() || i.bootstrap_key!=a.bootstrap_key{
        return Err(unauthorized("Nieprawidłowy klucz pierwszej konfiguracji."));
    }
    for (v, n) in [(&i.unit_name, 180), (&i.town, 120), (&i.full_name, 160)]{
        if !valid_text(v, n){
            return Err(bad("Sprawdź wymagane pola i ich format."));
        }
    }
    let email=i.email.trim().to_lowercase();
    if !email.contains('@')||email.len()>320{
        return Err(bad("Nieprawidłowy adres e-mail."));
    }
    let hash=new_hash(&i.password)?;
    let mut tx=a.db.begin().await.map_err(db_error)?;
    sqlx::query("LOCK TABLE osp_units IN EXCLUSIVE MODE").execute(&mut *tx).await.map_err(db_error)?;
    let exists:bool=sqlx::query_scalar("SELECT EXISTS(SELECT 1 FROM osp_units)").fetch_one(&mut *tx).await.map_err(db_error)?;
    if exists{
        return Err(ApiError(StatusCode::CONFLICT, "Pierwsza jednostka została już skonfigurowana.".into()));
    }
    let uid=Uuid::new_v4();
    let unit=Uuid::new_v4();
    let mem=Uuid::new_v4();
    let name=i.full_name.trim();
    sqlx::query("INSERT INTO osp_units(id,name,town) VALUES($1,$2,$3)").bind(unit).bind(i.unit_name.trim()).bind(i.town.trim()).execute(&mut *tx).await.map_err(db_error)?;
    sqlx::query("INSERT INTO users(id,email,full_name,password_hash) VALUES($1,$2,$3,$4)").bind(uid).bind(&email).bind(name).bind(hash).execute(&mut *tx).await.map_err(db_error)?;
    sqlx::query("INSERT INTO unit_memberships(id,user_id,unit_id) VALUES($1,$2,$3)").bind(mem).bind(uid).bind(unit).execute(&mut *tx).await.map_err(db_error)?;
    for role in ["CZLONEK_OSP", "PREZES", "ADMIN"] {
        assign(&mut tx, mem, role, Some(uid)).await?;
    }
    tx.commit().await.map_err(db_error)?;
    response_auth(&a, uid, &email, name).await
}
pub(crate) async fn recover_admin(State(a):State<App>, Json(i):Json<AdminRecovery>)->ApiResult<Json<Value>>{
    if a.bootstrap_key.is_empty() || i.bootstrap_key!=a.bootstrap_key{
        return Err(unauthorized("Nieprawidłowy klucz odzyskiwania administratora."));
    }
    if !valid_text(&i.full_name, 160){
        return Err(bad("Sprawdź wymagane pola i ich format."));
    }
    let email=i.email.trim().to_lowercase();
    if !email.contains('@')||email.len()>320{
        return Err(bad("Nieprawidłowy adres e-mail."));
    }
    let hash=new_hash(&i.password)?;
    let mut tx=a.db.begin().await.map_err(db_error)?;
    sqlx::query("LOCK TABLE osp_units IN EXCLUSIVE MODE").execute(&mut *tx).await.map_err(db_error)?;
    let admin_exists:bool=sqlx::query_scalar("SELECT EXISTS(SELECT 1 FROM users u JOIN unit_memberships m ON m.user_id=u.id JOIN membership_roles mr ON mr.membership_id=m.id JOIN roles r ON r.id=mr.role_id WHERE u.active AND m.status='ACTIVE' AND r.code='ADMIN' AND (mr.valid_until IS NULL OR mr.valid_until>=CURRENT_DATE))")
        .fetch_one(&mut *tx).await.map_err(db_error)?;
    if admin_exists{
        return Err(ApiError(StatusCode::CONFLICT, "W systemie istnieje już aktywny administrator.".into()));
    }
    let unit_id:Option<Uuid>=sqlx::query_scalar("SELECT id FROM osp_units ORDER BY created_at,id LIMIT 1")
        .fetch_optional(&mut *tx).await.map_err(db_error)?;
    let Some(unit_id)=unit_id else{
        return Err(ApiError(StatusCode::CONFLICT, "Nie ma skonfigurowanej jednostki. Użyj pierwszej konfiguracji.".into()));
    };
    let existing_user:Option<Uuid>=sqlx::query_scalar("SELECT id FROM users WHERE email=$1 FOR UPDATE").bind(&email).fetch_optional(&mut *tx).await.map_err(db_error)?;
    let full_name=i.full_name.trim();
    let user_id=if let Some(user_id)=existing_user{
        sqlx::query("UPDATE users SET full_name=$2,password_hash=$3,active=TRUE WHERE id=$1").bind(user_id).bind(full_name).bind(hash).execute(&mut *tx).await.map_err(db_error)?;
        user_id
    }else{
        let user_id=Uuid::new_v4();
        sqlx::query("INSERT INTO users(id,email,full_name,password_hash) VALUES($1,$2,$3,$4)").bind(user_id).bind(&email).bind(full_name).bind(hash).execute(&mut *tx).await.map_err(db_error)?;
        user_id
    };
    let existing_membership:Option<Uuid>=sqlx::query_scalar("SELECT id FROM unit_memberships WHERE user_id=$1 AND unit_id=$2 FOR UPDATE").bind(user_id).bind(unit_id).fetch_optional(&mut *tx).await.map_err(db_error)?;
    let membership_id=if let Some(membership_id)=existing_membership{
        sqlx::query("UPDATE unit_memberships SET status='ACTIVE',left_at=NULL WHERE id=$1").bind(membership_id).execute(&mut *tx).await.map_err(db_error)?;
        membership_id
    }else{
        let membership_id=Uuid::new_v4();
        sqlx::query("INSERT INTO unit_memberships(id,user_id,unit_id) VALUES($1,$2,$3)").bind(membership_id).bind(user_id).bind(unit_id).execute(&mut *tx).await.map_err(db_error)?;
        membership_id
    };
    let has_admin_role:bool=sqlx::query_scalar("SELECT EXISTS(SELECT 1 FROM membership_roles mr JOIN roles r ON r.id=mr.role_id WHERE mr.membership_id=$1 AND r.code='ADMIN' AND (mr.valid_until IS NULL OR mr.valid_until>=CURRENT_DATE))").bind(membership_id).fetch_one(&mut *tx).await.map_err(db_error)?;
    if !has_admin_role{
        assign(&mut tx, membership_id, "ADMIN", Some(user_id)).await?;
    }
    sqlx::query("INSERT INTO audit_log(id,unit_id,actor_user_id,action,entity_type,entity_id) VALUES($1,$2,$3,'ADMIN_RECOVERED','users',$3)")
        .bind(Uuid::new_v4()).bind(unit_id).bind(user_id).execute(&mut *tx).await.map_err(db_error)?;
    tx.commit().await.map_err(db_error)?;
    response_auth(&a, user_id, &email, full_name).await
}
pub(crate) async fn login(State(a):State<App>, Json(i):Json<Login>)->ApiResult<Json<Value>>{
    let email=i.email.trim().to_lowercase();
    let u=sqlx::query_as::<_, User>("SELECT id,email,full_name,password_hash,active FROM users WHERE email=$1").bind(&email).fetch_optional(&a.db).await.map_err(db_error)?;
    let Some(u)=u else{
        return Err(unauthorized("Nieprawidłowy e-mail lub hasło."));
    };
    if !u.active||!verify_password(&i.password, &u.password_hash){
        return Err(unauthorized("Nieprawidłowy e-mail lub hasło."));
    }
    response_auth(&a, u.id, &u.email, &u.full_name).await
}
pub(crate) async fn me(State(a):State<App>, h:HeaderMap)->ApiResult<Json<Value>>{
    let uid=auth(&h, &a.jwt_key)?;
    let u=sqlx::query_as::<_, User>("SELECT id,email,full_name,password_hash,active FROM users WHERE id=$1 AND active").bind(uid).fetch_optional(&a.db).await.map_err(db_error)?.ok_or_else(||unauthorized("Konto nie istnieje."))?;
    let memberships=sqlx::query("SELECT m.id,m.unit_id,u.name AS unit_name,u.town,COALESCE(array_agg(DISTINCT CASE WHEN r.code='MDP' AND usr.birth_date<=CURRENT_DATE-INTERVAL '16 years' THEN 'CZLONEK_OSP' ELSE r.code END) FILTER(WHERE r.code IS NOT NULL),'{}') AS roles FROM unit_memberships m JOIN osp_units u ON u.id=m.unit_id JOIN users usr ON usr.id=m.user_id LEFT JOIN membership_roles mr ON mr.membership_id=m.id AND (mr.valid_until IS NULL OR mr.valid_until>=CURRENT_DATE) LEFT JOIN roles r ON r.id=mr.role_id WHERE m.user_id=$1 AND m.status='ACTIVE' GROUP BY m.id,u.name,u.town ORDER BY u.name").bind(uid).fetch_all(&a.db).await.map_err(db_error)?;
    let values:Vec<Value>=memberships.iter().map(|r|json!({
        "id":r.get::<Uuid, _>("id"), "unitId":r.get::<Uuid, _>("unit_id"), "unitName":r.get::<String, _>("unit_name"), "town":r.get::<String, _>("town"), "roles":r.get::<Vec<String>, _>("roles")
    })).collect();
    Ok(Json(json!({
        "user":{
            "id":u.id, "email":u.email, "fullName":u.full_name
        }, "memberships":values
    })))
}
