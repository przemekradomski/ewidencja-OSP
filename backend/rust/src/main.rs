mod app_state;
mod connect_database;
mod errors;
mod handlers;
mod models;
mod repository;
mod security;
use axum::{
    Json,
    Router,
    http::{
        HeaderValue,
        Method,
        header
    },
    routing::{
        get,
        post,
        put,
        delete
    }
};
use base64::{
    Engine as _,
    engine::general_purpose::STANDARD
};
use serde_json::json;
use std::{
    env,
    net::SocketAddr,
    sync::Arc
};
use tower_http::{
    cors::CorsLayer,
    trace::TraceLayer
};
use app_state::App;
use connect_database::connect_database;
use handlers::*;
#[tokio::main]
async fn main() -> Result<(), Box<dyn std::error::Error>> {
    let jwt_secret = STANDARD.decode(env::var("JWT_SECRET")?)?;
    if jwt_secret.len() < 32 {
        return Err("JWT_SECRET musi dekodować się do minimum 32 bajtów".into());
    }
    let state = App {
        db: connect_database().await?, jwt_key: Arc::new(jwt_secret), bootstrap_key: env::var("OSP_BOOTSTRAP_KEY").unwrap_or_default(), };
    let cors = CorsLayer::new()
    .allow_origin([
    HeaderValue::from_static("http://localhost:8081"), HeaderValue::from_static("http://localhost:19006"), ])
    .allow_methods([Method::GET, Method::POST, Method::PUT, Method::DELETE, Method::OPTIONS])
    .allow_headers([header::AUTHORIZATION, header::CONTENT_TYPE, header::ACCEPT]);
    let app = Router::new()
    .route("/actuator/health", get(|| async {
        Json(json!({
            "status": "UP"
        }))
    }))
    .route("/api/v1/auth/bootstrap", post(bootstrap))
    .route("/api/v1/auth/admin-recovery", post(recover_admin))
    .route("/api/v1/auth/login", post(login))
    .route("/api/v1/me", get(me))
    .route("/api/v1/admin/units", get(admin_units).post(create_unit))
    .route("/api/v1/units/{unit_id}/members", get(members).post(create_member))
    .route("/api/v1/units/{unit_id}/members/{membership_id}/roles", put(update_roles))
    .route("/api/v1/units/{unit_id}/members/{membership_id}", delete(delete_member))
    .route("/api/v1/units/{unit_id}/events", get(events).post(create_event))
    .route("/api/v1/units/{unit_id}/vehicles", get(vehicles).post(create_vehicle))
    .route("/api/v1/units/{unit_id}/trips", get(trips).post(create_trip))
    .route("/api/v1/units/{unit_id}/fuel-cards", get(fuel_cards).post(create_fuel_card))
    .route("/api/v1/units/{unit_id}/work-days", get(work_days).post(create_work_day))
    .route("/api/v1/units/{unit_id}/settlements", get(settlements).post(create_settlement))
    .with_state(state)
    .layer(cors)
    .layer(TraceLayer::new_for_http());
    let port = env::var("SERVER_PORT").unwrap_or_else(|_| "8080".into()).parse::<u16>()?;
    let listener = tokio::net::TcpListener::bind(SocketAddr::from(([0, 0, 0, 0], port))).await?;
    axum::serve(listener, app).await?;
    Ok(())
}
