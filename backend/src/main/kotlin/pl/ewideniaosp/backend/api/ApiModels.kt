package pl.ewideniaosp.backend.api

import jakarta.validation.constraints.Email
import jakarta.validation.constraints.NotBlank
import jakarta.validation.constraints.NotEmpty
import jakarta.validation.constraints.NotNull
import jakarta.validation.constraints.Size
import java.time.OffsetDateTime
import java.util.UUID

enum class RoleCode {
    ADMIN, MDP, CZLONEK_OSP, NACZELNIK, PREZES, OPIEKUN_MDP
}

data class BootstrapRequest(
    @field:NotBlank val bootstrapKey: String,
    @field:NotBlank @field:Size(max = 180) val unitName: String,
    @field:NotBlank @field:Size(max = 120) val town: String,
    @field:NotBlank @field:Size(max = 160) val fullName: String,
    @field:Email @field:NotBlank @field:Size(max = 320) val email: String,
    @field:Size(min = 12, max = 72) val password: String,
)

data class LoginRequest(
    @field:Email @field:NotBlank val email: String,
    @field:NotBlank val password: String,
)

data class CreateMemberRequest(
    @field:NotBlank @field:Size(max = 160) val fullName: String,
    @field:Email @field:NotBlank @field:Size(max = 320) val email: String,
    @field:Size(min = 12, max = 72) val temporaryPassword: String,
    @field:NotEmpty val roles: Set<RoleCode>,
    val birthDate: java.time.LocalDate? = null,
)

data class CreateUnitRequest(
    @field:NotBlank @field:Size(max = 180) val name: String,
    @field:NotBlank @field:Size(max = 120) val town: String,
)

data class UnitView(val id: UUID, val name: String, val town: String)

data class UpdateMemberRolesRequest(@field:NotEmpty val roles: Set<RoleCode>)

data class AuthResponse(
    val accessToken: String,
    val tokenType: String = "Bearer",
    val expiresIn: Long,
    val user: UserView,
)

data class UserView(val id: UUID, val email: String, val fullName: String)

data class MembershipView(
    val id: UUID,
    val unitId: UUID,
    val unitName: String,
    val town: String,
    val roles: List<RoleCode>,
)

data class MeResponse(val user: UserView, val memberships: List<MembershipView>)

data class MemberView(
    val membershipId: UUID,
    val userId: UUID,
    val fullName: String,
    val email: String,
    val status: String,
    val roles: List<RoleCode>,
)

data class CreateEventRequest(
    @field:NotBlank @field:Size(max = 180) val title: String,
    @field:NotBlank @field:Size(max = 80) val eventType: String,
    @field:NotNull val startsAt: OffsetDateTime,
    val endsAt: OffsetDateTime? = null,
    @field:NotBlank @field:Size(max = 240) val location: String,
)

data class EventView(
    val id: UUID,
    val title: String,
    val eventType: String,
    val startsAt: OffsetDateTime,
    val endsAt: OffsetDateTime?,
    val location: String,
    val status: String,
)

data class CreateVehicleRequest(
    @field:NotBlank @field:Size(max = 40) val callSign: String,
    @field:NotBlank @field:Size(max = 120) val name: String,
    @field:NotBlank @field:Size(max = 60) val category: String,
    @field:Size(max = 16) val registration: String? = null,
    val seats: Int? = null,
)

data class VehicleView(
    val id: UUID,
    val callSign: String,
    val name: String,
    val category: String,
    val registration: String?,
    val seats: Int?,
    val status: String,
)

data class CreateTripRequest(
    @field:NotBlank @field:Size(max = 100) val incidentType: String,
    @field:NotNull val occurredAt: OffsetDateTime,
    @field:Size(max = 240) val address: String? = null,
    val details: String? = null,
)

data class TripView(
    val id: UUID,
    val incidentNo: Long,
    val incidentType: String,
    val occurredAt: OffsetDateTime,
    val address: String?,
    val details: String?,
    val status: String,
)

data class ApiError(val message: String)
