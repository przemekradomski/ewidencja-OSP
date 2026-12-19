use sqlx::{
    PgPool,
    postgres::{PgConnectOptions, PgPoolOptions}
};

pub(crate) async fn connect_database() -> Result<PgPool, Box<dyn std::error::Error>> {
    let url = std::env::var("DB_URL")?;
    if url.trim().is_empty() {
        return Err("DB_URL nie może być puste; ustaw adres PostgreSQL dla ewidencja_osp".into());
    }

    // The existing .env may use the JDBC prefix from the Kotlin backend.
    let url = url.strip_prefix("jdbc:").unwrap_or(&url);
    let mut options = url.parse::<PgConnectOptions>()?;
    options = options.database("ewidencja_osp");

    if let Ok(username) = std::env::var("DB_USERNAME") {
        options = options.username(&username);
    }
    if let Ok(password) = std::env::var("DB_PASSWORD") {
        options = options.password(&password);
    }

    let pool = PgPoolOptions::new()
        .max_connections(12)
        .connect_with(options)
        .await?;

    migrate(&pool).await?;
    Ok(pool)
}
async fn migrate(db:&PgPool)->Result<(), sqlx::Error>{
    let exists:bool=sqlx::query_scalar("SELECT to_regclass('public.users') IS NOT NULL").fetch_one(db).await?;
    if !exists {
        sqlx::raw_sql(include_str!("../../src/main/resources/db/migration/V1__osp_schema.sql")).execute(db).await?;
        sqlx::raw_sql(include_str!("../../src/main/resources/db/migration/V2__admin_and_birth_date.sql")).execute(db).await?;
        sqlx::raw_sql(include_str!("../../src/main/resources/db/migration/V3__roles_and_permissions.sql")).execute(db).await?;
        sqlx::raw_sql(include_str!("../../src/main/resources/db/migration/V4__fuel_cards_work_days_settlements.sql")).execute(db).await?;
        sqlx::raw_sql(include_str!("../../src/main/resources/db/migration/V5__trip_details.sql")).execute(db).await?;
    } else {
        let has_birth:bool=sqlx::query_scalar("SELECT EXISTS(SELECT 1 FROM information_schema.columns WHERE table_name='users' AND column_name='birth_date')").fetch_one(db).await?;
        if !has_birth {
            sqlx::raw_sql(include_str!("../../src/main/resources/db/migration/V2__admin_and_birth_date.sql")).execute(db).await?;
        }
        sqlx::raw_sql(include_str!("../../src/main/resources/db/migration/V3__roles_and_permissions.sql")).execute(db).await?;
        // Ensure new tables exist (idempotent).
        sqlx::raw_sql(include_str!("../../src/main/resources/db/migration/V4__fuel_cards_work_days_settlements.sql")).execute(db).await?;
        // Trip details columns for alarm dispatches (idempotent).
        sqlx::raw_sql(include_str!("../../src/main/resources/db/migration/V5__trip_details.sql")).execute(db).await?;
    }
    Ok(())
}
