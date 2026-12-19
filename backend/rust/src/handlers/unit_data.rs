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
        db_error,
        bad
    },
    models::{
        Event,
        EventInput,
        Vehicle,
        VehicleInput,
        Trip,
        TripInput
    },
    repository::{
        require,
        require_membership,
        audit,
        valid_text
    },
    security::auth
};
pub(crate) async fn events(State(a):State<App>, h:HeaderMap, Path(unit):Path<Uuid>)->ApiResult<Json<Vec<Event>>>{
    let uid=auth(&h, &a.jwt_key)?;
    require_membership(&a.db, uid, unit).await?;
    Ok(Json(sqlx::query_as::<_, Event>("SELECT id,title,event_type,starts_at,ends_at,location,status FROM events WHERE unit_id=$1 ORDER BY starts_at").bind(unit).fetch_all(&a.db).await.map_err(db_error)?))
}
pub(crate) async fn create_event(State(a):State<App>, h:HeaderMap, Path(unit):Path<Uuid>, Json(i):Json<EventInput>)->ApiResult<(StatusCode, Json<Event>)>{
    let uid=auth(&h, &a.jwt_key)?;
    require(&a.db, uid, unit, &["PREZES", "NACZELNIK", "OPIEKUN_MDP"]).await?;
    if !valid_text(&i.title, 180)||!valid_text(&i.event_type, 80)||!valid_text(&i.location, 240)||i.ends_at.is_some_and(|end|end<i.starts_at){
        return Err(bad("Sprawdź wymagane pola i ich format."));
    }
    let id=Uuid::new_v4();
    let row=sqlx::query_as::<_, Event>("INSERT INTO events(id,unit_id,title,event_type,starts_at,ends_at,location,created_by_user_id) VALUES($1,$2,$3,$4,$5,$6,$7,$8) RETURNING id,title,event_type,starts_at,ends_at,location,status").bind(id).bind(unit).bind(i.title.trim()).bind(i.event_type.trim()).bind(i.starts_at).bind(i.ends_at).bind(i.location.trim()).bind(uid).fetch_one(&a.db).await.map_err(db_error)?;
    audit(&a.db, unit, uid, "EVENT_CREATED", "events", id).await?;
    Ok((StatusCode::CREATED, Json(row)))
}
pub(crate) async fn vehicles(State(a):State<App>, h:HeaderMap, Path(unit):Path<Uuid>)->ApiResult<Json<Vec<Vehicle>>>{
    let uid=auth(&h, &a.jwt_key)?;
    require_membership(&a.db, uid, unit).await?;
    Ok(Json(sqlx::query_as::<_, Vehicle>("SELECT id,call_sign,name,category,registration,seats,status FROM vehicles WHERE unit_id=$1 AND status<>'RETIRED' ORDER BY call_sign").bind(unit).fetch_all(&a.db).await.map_err(db_error)?))
}
pub(crate) async fn create_vehicle(State(a):State<App>, h:HeaderMap, Path(unit):Path<Uuid>, Json(i):Json<VehicleInput>)->ApiResult<(StatusCode, Json<Vehicle>)>{
    let uid=auth(&h, &a.jwt_key)?;
    require(&a.db, uid, unit, &["PREZES", "NACZELNIK"]).await?;
    if !valid_text(&i.call_sign, 40)||!valid_text(&i.name, 120)||!valid_text(&i.category, 60)||i.seats.is_some_and(|n|n<=0){
        return Err(bad("Sprawdź wymagane pola i liczbę miejsc."));
    }
    let id=Uuid::new_v4();
    let row=sqlx::query_as::<_, Vehicle>("INSERT INTO vehicles(id,unit_id,call_sign,name,category,registration,seats) VALUES($1,$2,$3,$4,$5,$6,$7) RETURNING id,call_sign,name,category,registration,seats,status").bind(id).bind(unit).bind(i.call_sign.trim()).bind(i.name.trim()).bind(i.category.trim()).bind(i.registration).bind(i.seats).fetch_one(&a.db).await.map_err(db_error)?;
    audit(&a.db, unit, uid, "VEHICLE_CREATED", "vehicles", id).await?;
    Ok((StatusCode::CREATED, Json(row)))
}
pub(crate) async fn trips(State(a):State<App>, h:HeaderMap, Path(unit):Path<Uuid>)->ApiResult<Json<Vec<Trip>>>{
    let uid=auth(&h, &a.jwt_key)?;
    require(&a.db, uid, unit, &["PREZES", "NACZELNIK", "CZLONEK_OSP"]).await?;
    Ok(Json(sqlx::query_as::<_, Trip>(
        "SELECT id,incident_no,incident_type,occurred_at,address,details,status,location,departed_at,returned_at,driver_name,commander_name,rescuers,vehicle_id FROM trips WHERE unit_id=$1 ORDER BY occurred_at DESC"
    ).bind(unit).fetch_all(&a.db).await.map_err(db_error)?))
}
pub(crate) async fn create_trip(State(a):State<App>, h:HeaderMap, Path(unit):Path<Uuid>, Json(i):Json<TripInput>)->ApiResult<(StatusCode, Json<Trip>)>{
    let uid=auth(&h, &a.jwt_key)?;
    require(&a.db, uid, unit, &["PREZES", "NACZELNIK", "CZLONEK_OSP"]).await?;
    let allowed_types = ["Pożar", "Miejscowe zagrożenie", "Alarm fałszywy", "Zabezpieczenie rejonu operacyjnego"];
    let incident_type = i.incident_type.trim().to_string();
    if !allowed_types.contains(&incident_type.as_str()) {
        return Err(bad("Wybierz rodzaj zdarzenia: Pożar, Miejscowe zagrożenie, Alarm fałszywy lub Zabezpieczenie rejonu operacyjnego."));
    }
    let location = i.location.as_deref().unwrap_or("").trim().to_string();
    if !valid_text(&location, 240) {
        return Err(bad("Podaj miejsce zdarzenia."));
    }
    let driver_name = i.driver_name.as_deref().unwrap_or("").trim().to_string();
    let commander_name = i.commander_name.as_deref().unwrap_or("").trim().to_string();
    if !valid_text(&driver_name, 160) || !valid_text(&commander_name, 160) {
        return Err(bad("Podaj imię i nazwisko kierowcy oraz dowódcy."));
    }
    let rescuers: Vec<String> = i.rescuers.iter().map(|s| s.trim().to_string()).filter(|s| !s.is_empty()).collect();
    if rescuers.iter().any(|r| r.chars().count() > 160) {
        return Err(bad("Imię i nazwisko ratownika jest za długie."));
    }
    let departed_at = i.departed_at.ok_or_else(|| bad("Podaj godzinę wyjazdu."))?;
    let returned_at = i.returned_at.ok_or_else(|| bad("Podaj godzinę powrotu."))?;
    if returned_at < departed_at {
        return Err(bad("Godzina powrotu nie może być wcześniejsza niż godzina wyjazdu."));
    }
    if let Some(vehicle_id) = i.vehicle_id {
        let seats: Option<Option<i16>> = sqlx::query_scalar("SELECT seats FROM vehicles WHERE id=$1 AND unit_id=$2 AND status<>'RETIRED'")
            .bind(vehicle_id).bind(unit).fetch_optional(&a.db).await.map_err(db_error)?;
        let seats = seats.flatten().ok_or_else(|| bad("Wybrany pojazd nie istnieje lub nie ma określonej obsady."))?;
        let max_rescuers = (seats as i32 - 2).max(0) as usize;
        if rescuers.len() > max_rescuers {
            return Err(bad(&format!("Dla obsady {}-osobowej możesz wpisać maksymalnie {} ratowników.", seats, max_rescuers)));
        }
    } else if rescuers.len() > 4 {
        return Err(bad("Podano zbyt wielu ratowników."));
    }

    let id=Uuid::new_v4();
    let rescuers_json = serde_json::to_value(&rescuers).unwrap_or_else(|_| serde_json::json!([]));
    let row=sqlx::query_as::<_, Trip>(
        "INSERT INTO trips(id,unit_id,incident_type,occurred_at,address,details,created_by_user_id,location,departed_at,returned_at,driver_name,commander_name,rescuers,vehicle_id)
         VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14)
         RETURNING id,incident_no,incident_type,occurred_at,address,details,status,location,departed_at,returned_at,driver_name,commander_name,rescuers,vehicle_id"
    )
    .bind(id).bind(unit).bind(&incident_type).bind(i.occurred_at)
    .bind(i.address).bind(i.details).bind(uid)
    .bind(&location).bind(departed_at).bind(returned_at)
    .bind(&driver_name).bind(&commander_name).bind(rescuers_json).bind(i.vehicle_id)
    .fetch_one(&a.db).await.map_err(db_error)?;
    audit(&a.db, unit, uid, "TRIP_CREATED", "trips", id).await?;
    Ok((StatusCode::CREATED, Json(row)))
}
