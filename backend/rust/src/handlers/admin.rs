use axum::{
    Json,
    extract::State,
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
        db_error,
        forbidden,
        bad
    },
    models::{
        Unit,
        UnitInput
    },
    repository::{
        is_admin,
        audit,
        valid_text
    },
    security::auth
};
pub(crate) async fn admin_units(State(a):State<App>, h:HeaderMap)->ApiResult<Json<Vec<Unit>>>{
    let uid=auth(&h, &a.jwt_key)?;
    if !is_admin(&a.db, uid).await?{
        return Err(forbidden());
    }
    let rows=sqlx::query_as::<_, Unit>("SELECT id,name,town FROM osp_units ORDER BY name").fetch_all(&a.db).await.map_err(db_error)?;
    Ok(Json(rows))
}
pub(crate) async fn create_unit(State(a):State<App>, h:HeaderMap, Json(i):Json<UnitInput>)->ApiResult<(StatusCode, Json<Unit>)>{
    let uid=auth(&h, &a.jwt_key)?;
    if !is_admin(&a.db, uid).await?{
        return Err(forbidden());
    }
    if !valid_text(&i.name, 180)||!valid_text(&i.town, 120){
        return Err(bad("Sprawdź wymagane pola i ich format."));
    }
    let id=Uuid::new_v4();
    let row=sqlx::query_as::<_, Unit>("INSERT INTO osp_units(id,name,town) VALUES($1,$2,$3) RETURNING id,name,town").bind(id).bind(i.name.trim()).bind(i.town.trim()).fetch_one(&a.db).await.map_err(db_error)?;
    audit(&a.db, id, uid, "UNIT_CREATED", "osp_units", id).await?;
    Ok((StatusCode::CREATED, Json(row)))
}
