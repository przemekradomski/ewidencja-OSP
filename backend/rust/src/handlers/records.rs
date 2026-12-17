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
        bad,
        db_error
    },
    models::{
        FuelCard,
        FuelCardInput,
        Settlement,
        SettlementInput,
        WorkDay,
        WorkDayInput
    },
    repository::{
        audit,
        require,
        valid_text
    },
    security::auth
};

fn valid_fuel_status(value: &str) -> bool {
    matches!(value, "AKTYWNA" | "DO_ROZLICZENIA" | "ROZLICZONA")
}
fn valid_work_status(value: &str) -> bool {
    matches!(value, "DO_ZATWIERDZENIA" | "ZATWIERDZONY")
}
fn valid_settlement_status(value: &str) -> bool {
    matches!(value, "DO_ROZLICZENIA" | "WYSLANY" | "ROZLICZONY")
}

pub(crate) async fn fuel_cards(State(a):State<App>, h:HeaderMap, Path(unit):Path<Uuid>)->ApiResult<Json<Vec<FuelCard>>>{
    let uid=auth(&h, &a.jwt_key)?;
    require(&a.db, uid, unit, &["ADMIN","PREZES","NACZELNIK","GMINA","CZLONEK_OSP","GOSPODARZ"]).await?;
    Ok(Json(sqlx::query_as::<_, FuelCard>(
        "SELECT id, vehicle_name, card_number, monthly_limit_liters::float8 as monthly_limit_liters, used_liters::float8 as used_liters, month_label, status FROM fuel_cards WHERE unit_id=$1 ORDER BY created_at DESC"
    ).bind(unit).fetch_all(&a.db).await.map_err(db_error)?))
}

pub(crate) async fn create_fuel_card(State(a):State<App>, h:HeaderMap, Path(unit):Path<Uuid>, Json(i):Json<FuelCardInput>)->ApiResult<(StatusCode, Json<FuelCard>)>{
    let uid=auth(&h, &a.jwt_key)?;
    require(&a.db, uid, unit, &["ADMIN","PREZES","NACZELNIK","GMINA","GOSPODARZ"]).await?;
    let status = i.status.unwrap_or_else(|| "DO_ROZLICZENIA".into());
    if !valid_text(&i.vehicle_name, 160) || !valid_text(&i.card_number, 40) || !valid_text(&i.month_label, 40) || !valid_fuel_status(&status) {
        return Err(bad("Sprawdź wymagane pola karty paliwowej."));
    }
    if i.monthly_limit_liters.is_some_and(|v| v < 0.0) || i.used_liters.unwrap_or(0.0) < 0.0 {
        return Err(bad("Wartości paliwa nie mogą być ujemne."));
    }
    let id = Uuid::new_v4();
    let row = sqlx::query_as::<_, FuelCard>(
        "INSERT INTO fuel_cards(id,unit_id,vehicle_name,card_number,monthly_limit_liters,used_liters,month_label,status,created_by_user_id)
         VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9)
         RETURNING id, vehicle_name, card_number, monthly_limit_liters::float8 as monthly_limit_liters, used_liters::float8 as used_liters, month_label, status"
    )
    .bind(id).bind(unit).bind(i.vehicle_name.trim()).bind(i.card_number.trim())
    .bind(i.monthly_limit_liters).bind(i.used_liters.unwrap_or(0.0))
    .bind(i.month_label.trim()).bind(&status).bind(uid)
    .fetch_one(&a.db).await.map_err(db_error)?;
    audit(&a.db, unit, uid, "FUEL_CARD_CREATED", "fuel_cards", id).await?;
    Ok((StatusCode::CREATED, Json(row)))
}

pub(crate) async fn work_days(State(a):State<App>, h:HeaderMap, Path(unit):Path<Uuid>)->ApiResult<Json<Vec<WorkDay>>>{
    let uid=auth(&h, &a.jwt_key)?;
    require(&a.db, uid, unit, &["ADMIN","PREZES","NACZELNIK","GOSPODARZ","CZLONEK_OSP"]).await?;
    Ok(Json(sqlx::query_as::<_, WorkDay>(
        "SELECT id, title, work_date, hours::float8 as hours, people_count, status FROM work_days WHERE unit_id=$1 ORDER BY work_date DESC, created_at DESC"
    ).bind(unit).fetch_all(&a.db).await.map_err(db_error)?))
}

pub(crate) async fn create_work_day(State(a):State<App>, h:HeaderMap, Path(unit):Path<Uuid>, Json(i):Json<WorkDayInput>)->ApiResult<(StatusCode, Json<WorkDay>)>{
    let uid=auth(&h, &a.jwt_key)?;
    // Gospodarz OSP dodaje dzień gospodarczy (zgodnie z uprawnieniem DAY_GOSPODARCZY_CREATE / rola).
    require(&a.db, uid, unit, &["ADMIN","PREZES","NACZELNIK","GOSPODARZ"]).await?;
    let status = i.status.unwrap_or_else(|| "DO_ZATWIERDZENIA".into());
    if !valid_text(&i.title, 180) || !valid_work_status(&status) || i.hours <= 0.0 || i.people_count <= 0 {
        return Err(bad("Sprawdź wymagane pola dnia gospodarczego."));
    }
    let id = Uuid::new_v4();
    let row = sqlx::query_as::<_, WorkDay>(
        "INSERT INTO work_days(id,unit_id,title,work_date,hours,people_count,status,created_by_user_id)
         VALUES($1,$2,$3,$4,$5,$6,$7,$8)
         RETURNING id, title, work_date, hours::float8 as hours, people_count, status"
    )
    .bind(id).bind(unit).bind(i.title.trim()).bind(i.work_date)
    .bind(i.hours).bind(i.people_count).bind(&status).bind(uid)
    .fetch_one(&a.db).await.map_err(db_error)?;
    audit(&a.db, unit, uid, "WORK_DAY_CREATED", "work_days", id).await?;
    Ok((StatusCode::CREATED, Json(row)))
}

pub(crate) async fn settlements(State(a):State<App>, h:HeaderMap, Path(unit):Path<Uuid>)->ApiResult<Json<Vec<Settlement>>>{
    let uid=auth(&h, &a.jwt_key)?;
    require(&a.db, uid, unit, &["ADMIN","PREZES","NACZELNIK","GMINA","CZLONEK_OSP"]).await?;
    Ok(Json(sqlx::query_as::<_, Settlement>(
        "SELECT id, title, details, amount_pln::float8 as amount_pln, status FROM settlements WHERE unit_id=$1 ORDER BY created_at DESC"
    ).bind(unit).fetch_all(&a.db).await.map_err(db_error)?))
}

pub(crate) async fn create_settlement(State(a):State<App>, h:HeaderMap, Path(unit):Path<Uuid>, Json(i):Json<SettlementInput>)->ApiResult<(StatusCode, Json<Settlement>)>{
    let uid=auth(&h, &a.jwt_key)?;
    require(&a.db, uid, unit, &["ADMIN","PREZES","NACZELNIK","GMINA","CZLONEK_OSP"]).await?;
    let status = i.status.unwrap_or_else(|| "DO_ROZLICZENIA".into());
    if !valid_text(&i.title, 200) || !valid_settlement_status(&status) || i.amount_pln.unwrap_or(0.0) < 0.0 {
        return Err(bad("Sprawdź wymagane pola meldunku."));
    }
    let id = Uuid::new_v4();
    let row = sqlx::query_as::<_, Settlement>(
        "INSERT INTO settlements(id,unit_id,title,details,amount_pln,status,created_by_user_id)
         VALUES($1,$2,$3,$4,$5,$6,$7)
         RETURNING id, title, details, amount_pln::float8 as amount_pln, status"
    )
    .bind(id).bind(unit).bind(i.title.trim()).bind(i.details)
    .bind(i.amount_pln.unwrap_or(0.0)).bind(&status).bind(uid)
    .fetch_one(&a.db).await.map_err(db_error)?;
    audit(&a.db, unit, uid, "SETTLEMENT_CREATED", "settlements", id).await?;
    Ok((StatusCode::CREATED, Json(row)))
}
