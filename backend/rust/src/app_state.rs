use std::sync::Arc;
use sqlx::PgPool;
#[derive(Clone)]
pub(crate) struct App {
    pub(crate) db: PgPool,
    pub(crate) jwt_key: Arc<Vec<u8>>,
    pub(crate) bootstrap_key: String
}
