use axum::{
    Json,
    http::StatusCode,
    response::{
        IntoResponse,
        Response
    }
};
use serde_json::json;
#[derive(Debug)]
pub(crate) struct ApiError(pub(crate) StatusCode, pub(crate) String);
impl IntoResponse for ApiError {
    fn into_response(self) -> Response {
        (self.0, Json(json!({
            "message": self.1
        }))).into_response()
    }
}
pub(crate) type ApiResult<T> = Result<T, ApiError>;
pub(crate) fn bad(message: impl Into<String>) -> ApiError {
    ApiError(StatusCode::BAD_REQUEST, message.into())
}
pub(crate) fn unauthorized(message: impl Into<String>) -> ApiError {
    ApiError(StatusCode::UNAUTHORIZED, message.into())
}
pub(crate) fn forbidden() -> ApiError {
    ApiError(StatusCode::FORBIDDEN, "Ta rola nie może wykonać tej operacji.".into())
}
pub(crate) fn db_error(error: sqlx::Error) -> ApiError {
    if let sqlx::Error::Database(ref database_error) = error {
        if database_error.code().as_deref() == Some("23505") {
            return ApiError(StatusCode::CONFLICT, "Rekord o podanych danych już istnieje.".into());
        }
    }
    eprintln!("database error: {error}");
    ApiError(StatusCode::INTERNAL_SERVER_ERROR, "Wystąpił błąd serwera.".into())
}
