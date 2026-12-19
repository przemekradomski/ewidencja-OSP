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
    pub(crate) details:Option<String>,
    pub(crate) location:Option<String>,
    pub(crate) departed_at:Option<DateTime<Utc>>,
    pub(crate) returned_at:Option<DateTime<Utc>>,
    pub(crate) driver_name:Option<String>,
    pub(crate) commander_name:Option<String>,
    #[serde(default)]
    pub(crate) rescuers:Vec<String>,
    pub(crate) vehicle_id:Option<Uuid>,
}
#[derive(Deserialize)] pub(crate) struct UnitInput {
    pub(crate) name:String,
    pub(crate) town:String
}

#[derive(Deserialize)]
#[serde(rename_all="camelCase")]
pub(crate) struct FuelCardInput {
    pub(crate) vehicle_name:String,
    pub(crate) card_number:String,
    pub(crate) monthly_limit_liters:Option<f64>,
    pub(crate) used_liters:Option<f64>,
    pub(crate) month_label:String,
    pub(crate) status:Option<String>
}

#[derive(Deserialize)]
#[serde(rename_all="camelCase")]
pub(crate) struct WorkDayInput {
    pub(crate) title:String,
    pub(crate) work_date:NaiveDate,
    pub(crate) hours:f64,
    pub(crate) people_count:i32,
    pub(crate) status:Option<String>
}

#[derive(Deserialize)]
#[serde(rename_all="camelCase")]
pub(crate) struct SettlementInput {
    pub(crate) title:String,
    pub(crate) details:Option<String>,
    pub(crate) amount_pln:Option<f64>,
    pub(crate) status:Option<String>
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
    pub(crate) status:String,
    pub(crate) location:Option<String>,
    pub(crate) departed_at:Option<DateTime<Utc>>,
    pub(crate) returned_at:Option<DateTime<Utc>>,
    #[sqlx(rename="driver_name")]
    pub(crate) driver_name:Option<String>,
    #[sqlx(rename="commander_name")]
    pub(crate) commander_name:Option<String>,
    #[sqlx(rename="rescuers")]
    pub(crate) rescuers:serde_json::Value,
    #[sqlx(rename="vehicle_id")]
    pub(crate) vehicle_id:Option<Uuid>,
}

#[derive(FromRow, Serialize)] #[serde(rename_all="camelCase")] pub(crate) struct FuelCard {
    pub(crate) id:Uuid,
    #[sqlx(rename="vehicle_name")] pub(crate) vehicle_name:String,
    #[sqlx(rename="card_number")] pub(crate) card_number:String,
    #[sqlx(rename="monthly_limit_liters")] pub(crate) monthly_limit_liters:Option<f64>,
    #[sqlx(rename="used_liters")] pub(crate) used_liters:f64,
    #[sqlx(rename="month_label")] pub(crate) month_label:String,
    pub(crate) status:String
}

#[derive(FromRow, Serialize)] #[serde(rename_all="camelCase")] pub(crate) struct WorkDay {
    pub(crate) id:Uuid,
    pub(crate) title:String,
    #[sqlx(rename="work_date")] pub(crate) work_date:NaiveDate,
    pub(crate) hours:f64,
    #[sqlx(rename="people_count")] pub(crate) people_count:i32,
    pub(crate) status:String
}

#[derive(FromRow, Serialize)] #[serde(rename_all="camelCase")] pub(crate) struct Settlement {
    pub(crate) id:Uuid,
    pub(crate) title:String,
    pub(crate) details:Option<String>,
    #[sqlx(rename="amount_pln")] pub(crate) amount_pln:f64,
    pub(crate) status:String
}
