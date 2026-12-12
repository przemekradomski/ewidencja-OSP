use axum::{
    Json,
    extract::{
        Path,
        State
    },
    http::{
        HeaderMap,
        StatusCode
    }
};
use uuid::Uuid;
use crate::{
    app_state::App,
    errors::{
        ApiResult,
        ApiError,
        db_error,
        bad,
        forbidden
    },
    models::{
        Member,
        MemberInput,
        RolesInput
    },
    repository::{
        require,
        assign,
        audit,
        valid_text
    },
    security::{
        auth,
        new_hash
    }
};
const ROLES: &[&str] = &["ADMIN", "MDP", "CZLONEK_OSP", "NACZELNIK", "PREZES", "OPIEKUN_MDP", "GOSPODARZ", "GMINA"];
pub(crate) async fn members(State(a):State<App>, h:HeaderMap, Path(unit):Path<Uuid>)->ApiResult<Json<Vec<Member>>>{
    let uid=auth(&h, &a.jwt_key)?;
    require(&a.db, uid, unit, &["ADMIN", "PREZES", "NACZELNIK", "OPIEKUN_MDP"]).await?;
    let rows=sqlx::query_as::<_, Member>("SELECT m.id AS membership_id,u.id AS user_id,u.full_name,u.email,m.status,COALESCE(array_agg(DISTINCT r.code) FILTER(WHERE r.code IS NOT NULL),'{}') AS roles FROM unit_memberships m JOIN users u ON u.id=m.user_id LEFT JOIN membership_roles mr ON mr.membership_id=m.id AND (mr.valid_until IS NULL OR mr.valid_until>=CURRENT_DATE) LEFT JOIN roles r ON r.id=mr.role_id WHERE m.unit_id=$1 GROUP BY m.id,u.id ORDER BY u.full_name").bind(unit).fetch_all(&a.db).await.map_err(db_error)?;
    Ok(Json(rows))
}
pub(crate) async fn create_member(State(a):State<App>, h:HeaderMap, Path(unit):Path<Uuid>, Json(i):Json<MemberInput>)->ApiResult<(StatusCode, Json<Member>)>{
    let uid=auth(&h, &a.jwt_key)?;
    let actor=require(&a.db, uid, unit, &["PREZES", "NACZELNIK", "OPIEKUN_MDP"]).await?;
    if actor.contains(&"OPIEKUN_MDP".to_string())&&!actor.iter().any(|r|["NACZELNIK", "PREZES", "ADMIN"].contains(&r.as_str()))&&i.roles.iter().any(|r|r!="MDP"){
        return Err(ApiError(StatusCode::FORBIDDEN, "Opiekun MDP może dodawać wyłącznie członków MDP.".into()));
    }
    if i.roles.iter().any(|r|r=="PREZES")&&!actor.iter().any(|r|["PREZES", "ADMIN"].contains(&r.as_str())){
        return Err(ApiError(StatusCode::FORBIDDEN, "Tylko prezes lub administrator może nadać rolę prezesa.".into()));
    }
    if i.roles.iter().any(|r|r=="ADMIN")&&!actor.contains(&"ADMIN".to_string()){
        return Err(ApiError(StatusCode::FORBIDDEN, "Rola administratora może być nadana tylko przez administratora.".into()));
    }
    if !valid_text(&i.full_name, 160)||!i.email.contains('@')||i.email.len()>320||i.roles.is_empty(){
        return Err(bad("Sprawdź wymagane pola i ich format."));
    }
    for role in &i.roles{
        if !ROLES.contains(&role.as_str()){
            return Err(bad("Nieznana rola."));
        }
    }
    let email=i.email.trim().to_lowercase();
    let password=if i.temporary_password.is_empty(){
        &i.password
    }else{
        &i.temporary_password
    };
    let hash=new_hash(password)?;
    let full=i.full_name.trim();
    if i.roles.contains(&"MDP".into())&&i.birth_date.is_none(){
        return Err(bad("Data urodzenia jest wymagana dla członka MDP."));
    }
    let mut tx=a.db.begin().await.map_err(db_error)?;
    let user=Uuid::new_v4();
    let mem=Uuid::new_v4();
    sqlx::query("INSERT INTO users(id,email,full_name,password_hash,birth_date) VALUES($1,$2,$3,$4,$5)").bind(user).bind(&email).bind(full).bind(hash).bind(i.birth_date).execute(&mut *tx).await.map_err(db_error)?;
    sqlx::query("INSERT INTO unit_memberships(id,user_id,unit_id) VALUES($1,$2,$3)").bind(mem).bind(user).bind(unit).execute(&mut *tx).await.map_err(db_error)?;
    for role in &i.roles {
        assign(&mut tx, mem, role, Some(uid)).await?;
    }
    tx.commit().await.map_err(db_error)?;
    audit(&a.db, unit, uid, "MEMBER_CREATED", "unit_memberships", mem).await?;
    let roles=i.roles;
    Ok((StatusCode::CREATED, Json(Member{
        membership_id:mem, user_id:user, full_name:full.into(), email, status:"ACTIVE".into(), roles
    })))
}
pub(crate) async fn update_roles(State(a):State<App>, h:HeaderMap, Path((unit, mem)):Path<(Uuid, Uuid)>, Json(i):Json<RolesInput>)->ApiResult<StatusCode>{
    let uid=auth(&h, &a.jwt_key)?;
    let actor=require(&a.db, uid, unit, &["ADMIN", "PREZES", "NACZELNIK"]).await?;
    if i.roles.iter().any(|r|!ROLES.contains(&r.as_str())||r=="ADMIN"){
        return Err(ApiError(StatusCode::FORBIDDEN, "Nie można nadać tej roli.".into()));
    }
    if i.roles.iter().any(|r|r=="PREZES")&&!actor.iter().any(|r|["ADMIN", "PREZES"].contains(&r.as_str())){
        return Err(ApiError(StatusCode::FORBIDDEN, "Tylko prezes lub administrator może nadać rolę prezesa.".into()));
    }
    let mut tx=a.db.begin().await.map_err(db_error)?;
    let ok:bool=sqlx::query_scalar("SELECT EXISTS(SELECT 1 FROM unit_memberships WHERE id=$1 AND unit_id=$2)").bind(mem).bind(unit).fetch_one(&mut *tx).await.map_err(db_error)?;
    if !ok{
        return Err(ApiError(StatusCode::NOT_FOUND, "Nie znaleziono członkostwa.".into()));
    }
    sqlx::query("UPDATE membership_roles SET valid_until=CURRENT_DATE-INTERVAL '1 day' WHERE membership_id=$1 AND valid_until IS NULL").bind(mem).execute(&mut *tx).await.map_err(db_error)?;
    for role in &i.roles{
        assign(&mut tx, mem, role, Some(uid)).await?;
    }
    tx.commit().await.map_err(db_error)?;
    audit(&a.db, unit, uid, "MEMBER_ROLES_UPDATED", "unit_memberships", mem).await?;
    Ok(StatusCode::NO_CONTENT)
}
pub(crate) async fn delete_member(State(a):State<App>, h:HeaderMap, Path((unit, mem)):Path<(Uuid, Uuid)>)->ApiResult<StatusCode>{
    let uid=auth(&h, &a.jwt_key)?;
    require(&a.db, uid, unit, &["ADMIN", "PREZES", "NACZELNIK"]).await?;
    let mut tx=a.db.begin().await.map_err(db_error)?;
    let result=sqlx::query("UPDATE unit_memberships SET status='INACTIVE',left_at=CURRENT_DATE WHERE id=$1 AND unit_id=$2").bind(mem).bind(unit).execute(&mut *tx).await.map_err(db_error)?;
    if result.rows_affected()==0{
        return Err(ApiError(StatusCode::NOT_FOUND, "Nie znaleziono członkostwa.".into()));
    }
    sqlx::query("UPDATE membership_roles SET valid_until=CURRENT_DATE-INTERVAL '1 day' WHERE membership_id=$1 AND valid_until IS NULL").bind(mem).execute(&mut *tx).await.map_err(db_error)?;
    tx.commit().await.map_err(db_error)?;
    audit(&a.db, unit, uid, "MEMBER_DEACTIVATED", "unit_memberships", mem).await?;
    Ok(StatusCode::NO_CONTENT)
}
