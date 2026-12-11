use axum::http::StatusCode;
use sqlx::PgPool;
use uuid::Uuid;
use crate::errors::{
    ApiResult,
    ApiError,
    db_error,
    forbidden
};
pub(crate) fn valid_text(value:&str, max:usize)->bool{
    !value.trim().is_empty()&&value.chars().count()<=max
}
pub(crate) async fn assign(tx:&mut sqlx::Transaction<'_, sqlx::Postgres>, mem:Uuid, role:&str, actor:Option<Uuid>)->ApiResult<()>{
    sqlx::query("INSERT INTO membership_roles(id,membership_id,role_id,granted_by_user_id) SELECT $1,$2,id,$3 FROM roles WHERE code=$4").bind(Uuid::new_v4()).bind(mem).bind(actor).bind(role).execute(&mut **tx).await.map_err(db_error)?;
    Ok(())
}
pub(crate) async fn audit(db:&PgPool, unit:Uuid, actor:Uuid, action:&str, kind:&str, id:Uuid)->ApiResult<()>{
    sqlx::query("INSERT INTO audit_log(id,unit_id,actor_user_id,action,entity_type,entity_id) VALUES($1,$2,$3,$4,$5,$6)").bind(Uuid::new_v4()).bind(unit).bind(actor).bind(action).bind(kind).bind(id).execute(db).await.map_err(db_error)?;
    Ok(())
}
pub(crate) async fn roles_for(db:&PgPool, uid:Uuid, unit:Uuid)->ApiResult<Vec<String>>{
    sqlx::query_scalar("SELECT DISTINCT CASE WHEN r.code='MDP' AND u.birth_date IS NOT NULL AND u.birth_date<=CURRENT_DATE-INTERVAL '16 years' THEN 'CZLONEK_OSP' ELSE r.code END FROM unit_memberships m JOIN users u ON u.id=m.user_id JOIN membership_roles mr ON mr.membership_id=m.id JOIN roles r ON r.id=mr.role_id WHERE m.user_id=$1 AND m.unit_id=$2 AND m.status='ACTIVE' AND (mr.valid_until IS NULL OR mr.valid_until>=CURRENT_DATE)").bind(uid).bind(unit).fetch_all(db).await.map_err(db_error)
}
pub(crate) async fn is_admin(db:&PgPool, uid:Uuid)->ApiResult<bool>{
    sqlx::query_scalar("SELECT EXISTS(SELECT 1 FROM unit_memberships m JOIN membership_roles mr ON mr.membership_id=m.id JOIN roles r ON r.id=mr.role_id WHERE m.user_id=$1 AND m.status='ACTIVE' AND r.code='ADMIN' AND (mr.valid_until IS NULL OR mr.valid_until>=CURRENT_DATE))").bind(uid).fetch_one(db).await.map_err(db_error)
}
pub(crate) async fn require(db:&PgPool, uid:Uuid, unit:Uuid, allowed:&[&str])->ApiResult<Vec<String>>{
    if is_admin(db, uid).await? {
        return Ok(vec!["ADMIN".into()]);
    }
    let actual=roles_for(db, uid, unit).await?;
    if actual.iter().any(|r|allowed.contains(&r.as_str())){
        Ok(actual)
    }else{
        Err(forbidden())
    }
}
pub(crate) async fn require_membership(db:&PgPool, uid:Uuid, unit:Uuid)->ApiResult<()>{
    if is_admin(db, uid).await? {
        return Ok(());
    }
    let active:bool=sqlx::query_scalar("SELECT EXISTS(SELECT 1 FROM unit_memberships WHERE user_id=$1 AND unit_id=$2 AND status='ACTIVE')").bind(uid).bind(unit).fetch_one(db).await.map_err(db_error)?;
    if active {
        Ok(())
    } else {
        Err(ApiError(StatusCode::FORBIDDEN, "Brak aktywnego członkostwa w tej jednostce.".into()))
    }
}
