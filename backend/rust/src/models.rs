#[derive(Deserialize)]
#[serde(rename_all="camelCase")]
pub(crate) struct Bootstrap {
    pub(crate) bootstrap_key:String,
    pub(crate) unit_name:String,
    pub(crate) town:String,
    pub(crate) full_name:String,
    pub(crate) email:String,
    pub(crate) password:String
}
#[derive(Deserialize)]
#[serde(rename_all="camelCase")]
pub(crate) struct AdminRecovery {
    pub(crate) bootstrap_key:String,
    pub(crate) full_name:String,
    pub(crate) email:String,
    pub(crate) password:String
}
#[derive(Deserialize)] pub(crate) struct Login {
    pub(crate) email:String,
    pub(crate) password:String
}
#[derive(Deserialize)]
#[serde(rename_all="camelCase")]
pub(crate) struct MemberInput {
    pub(crate) full_name:String,
    pub(crate) email:String,
    #[serde(default)] pub(crate) temporary_password:String,
    #[serde(default)] pub(crate) password:String,
    pub(crate) roles:Vec<String>,
    pub(crate) birth_date:Option<NaiveDate>
}
#[derive(Deserialize)] pub(crate) struct RolesInput {
    pub(crate) roles:Vec<String>
}
#[derive(Deserialize)]
#[serde(rename_all="camelCase")]
pub(crate) struct EventInput {
    pub(crate) title:String,
    pub(crate) event_type:String,
    pub(crate) starts_at:DateTime<Utc>,
    pub(crate) ends_at:Option<DateTime<Utc>>,
    pub(crate) location:String
}
#[derive(Deserialize)]
#[serde(rename_all="camelCase")]
pub(crate) struct VehicleInput {
    pub(crate) call_sign:String,
    pub(crate) name:String,
    pub(crate) category:String,
    pub(crate) registration:Option<String>,
    pub(crate) seats:Option<i16>
}
#[derive(Deserialize)]
#[serde(rename_all="camelCase")]
pub(crate) struct TripInput {
    pub(crate) incident_type:String,
    pub(crate) occurred_at:DateTime<Utc>,
    pub(crate) address:Option<String>,
    pub(crate) details:Option<String>
}
#[derive(Deserialize)] pub(crate) struct UnitInput {
    pub(crate) name:String,
    pub(crate) town:String
}
#[derive(FromRow)] pub(crate) struct User {
    pub(crate) id:Uuid,
    pub(crate) email:String,
    pub(crate) full_name:String,
    pub(crate) password_hash:String,
    pub(crate) active:bool
}
#[derive(FromRow, Serialize)] #[serde(rename_all="camelCase")] pub(crate) struct Unit {
    pub(crate) id:Uuid,
    pub(crate) name:String,
    pub(crate) town:String
}
#[derive(FromRow, Serialize)] #[serde(rename_all="camelCase")] pub(crate) struct Member {
    pub(crate) membership_id:Uuid,
    pub(crate) user_id:Uuid,
    pub(crate) full_name:String,
    pub(crate) email:String,
    pub(crate) status:String,
    pub(crate) roles:Vec<String>
}
#[derive(FromRow, Serialize)] #[serde(rename_all="camelCase")] pub(crate) struct Event {
    pub(crate) id:Uuid,
    pub(crate) title:String,
    #[sqlx(rename="event_type")] pub(crate) event_type:String,
    pub(crate) starts_at:DateTime<Utc>,
    pub(crate) ends_at:Option<DateTime<Utc>>,
    pub(crate) location:String,
    pub(crate) status:String
}
#[derive(FromRow, Serialize)] #[serde(rename_all="camelCase")] pub(crate) struct Vehicle {
    pub(crate) id:Uuid,
    #[sqlx(rename="call_sign")] pub(crate) call_sign:String,
    pub(crate) name:String,
    pub(crate) category:String,
    pub(crate) registration:Option<String>,
    pub(crate) seats:Option<i16>,
    pub(crate) status:String
}
#[derive(FromRow, Serialize)] #[serde(rename_all="camelCase")] pub(crate) struct Trip {
    pub(crate) id:Uuid,
    pub(crate) incident_no:i64,
    #[sqlx(rename="incident_type")] pub(crate) incident_type:String,
    pub(crate) occurred_at:DateTime<Utc>,
    pub(crate) address:Option<String>,
    pub(crate) details:Option<String>,
    pub(crate) status:String
}
use chrono::{
    DateTime,
    NaiveDate,
    Utc
};
use serde::{
    Deserialize,
    Serialize
};
use sqlx::FromRow;
use uuid::Uuid;
