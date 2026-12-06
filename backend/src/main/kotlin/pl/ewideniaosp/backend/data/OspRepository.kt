package pl.ewideniaosp.backend.data

import org.springframework.jdbc.core.JdbcTemplate
import org.springframework.jdbc.core.RowMapper
import org.springframework.stereotype.Repository
import pl.ewideniaosp.backend.api.*
import java.sql.ResultSet
import java.time.OffsetDateTime
import java.time.ZoneOffset
import java.util.UUID

data class UserRecord(val id: UUID, val email: String, val fullName: String, val passwordHash: String, val active: Boolean)

@Repository
class OspRepository(private val jdbc: JdbcTemplate) {
    fun lockForBootstrap() {
        jdbc.execute("LOCK TABLE osp_units IN EXCLUSIVE MODE")
    }

    fun anyUnitExists(): Boolean = jdbc.queryForObject("SELECT EXISTS (SELECT 1 FROM osp_units)", Boolean::class.java) ?: false

    fun emailExists(email: String): Boolean = jdbc.queryForObject(
        "SELECT EXISTS (SELECT 1 FROM users WHERE email = ?)", Boolean::class.java, email,
    ) ?: false

    fun userByEmail(email: String): UserRecord? = jdbc.query(
        "SELECT id, email, full_name, password_hash, active FROM users WHERE email = ?",
        RowMapper { rs, _ -> userRow(rs) }, email,
    ).firstOrNull()

    fun userById(id: UUID): UserRecord? = jdbc.query(
        "SELECT id, email, full_name, password_hash, active FROM users WHERE id = ?",
        RowMapper { rs, _ -> userRow(rs) }, id,
    ).firstOrNull()

    fun createUser(email: String, fullName: String, passwordHash: String, birthDate: java.time.LocalDate? = null): UUID {
        val id = UUID.randomUUID()
        jdbc.update("INSERT INTO users (id, email, full_name, password_hash, birth_date) VALUES (?, ?, ?, ?, ?)", id, email, fullName, passwordHash, birthDate)
        return id
    }

    fun units(): List<UnitView> = jdbc.query(
        "SELECT id, name, town FROM osp_units ORDER BY name",
        RowMapper { rs, _ -> UnitView(rs.getObject("id", UUID::class.java), rs.getString("name"), rs.getString("town")) },
    )

    fun isAdmin(userId: UUID): Boolean = jdbc.queryForObject(
        """SELECT EXISTS (SELECT 1 FROM unit_memberships m JOIN membership_roles mr ON mr.membership_id = m.id
           JOIN roles r ON r.id = mr.role_id WHERE m.user_id = ? AND m.status = 'ACTIVE'
           AND r.code = 'ADMIN' AND (mr.valid_until IS NULL OR mr.valid_until >= CURRENT_DATE))""".trimIndent(),
        Boolean::class.java, userId,
    ) ?: false

    fun createUnit(name: String, town: String): UUID {
        val id = UUID.randomUUID()
        jdbc.update("INSERT INTO osp_units (id, name, town) VALUES (?, ?, ?)", id, name, town)
        return id
    }

    fun createMembership(userId: UUID, unitId: UUID): UUID {
        val id = UUID.randomUUID()
        jdbc.update("INSERT INTO unit_memberships (id, user_id, unit_id) VALUES (?, ?, ?)", id, userId, unitId)
        return id
    }

    fun assignRole(membershipId: UUID, role: RoleCode, grantedBy: UUID?) {
        jdbc.update(
            """INSERT INTO membership_roles (id, membership_id, role_id, granted_by_user_id)
               SELECT ?, ?, id, ? FROM roles WHERE code = ?""".trimIndent(),
            UUID.randomUUID(), membershipId, grantedBy, role.name,
        )
    }

    fun userRoles(membershipId: UUID): List<RoleCode> = jdbc.query(
        """SELECT DISTINCT CASE WHEN r.code = 'MDP' AND u.birth_date IS NOT NULL
                    AND u.birth_date <= CURRENT_DATE - INTERVAL '16 years' THEN 'CZLONEK_OSP' ELSE r.code END AS effective_code
           FROM membership_roles mr JOIN roles r ON r.id = mr.role_id
           JOIN unit_memberships m ON m.id = mr.membership_id JOIN users u ON u.id = m.user_id
           WHERE mr.membership_id = ? AND (mr.valid_until IS NULL OR mr.valid_until >= CURRENT_DATE)
           ORDER BY effective_code""".trimIndent(),
        RowMapper { rs, _ -> RoleCode.valueOf(rs.getString("effective_code")) }, membershipId,
    )

    fun rolesForUserInUnit(userId: UUID, unitId: UUID): List<RoleCode> = jdbc.query(
        """SELECT DISTINCT CASE WHEN r.code = 'MDP' AND u.birth_date IS NOT NULL
                    AND u.birth_date <= CURRENT_DATE - INTERVAL '16 years' THEN 'CZLONEK_OSP' ELSE r.code END AS effective_code
           FROM unit_memberships m JOIN users u ON u.id = m.user_id
           JOIN membership_roles mr ON mr.membership_id = m.id
           JOIN roles r ON r.id = mr.role_id
           WHERE m.user_id = ? AND m.unit_id = ? AND m.status = 'ACTIVE'
             AND (mr.valid_until IS NULL OR mr.valid_until >= CURRENT_DATE)
           ORDER BY effective_code""".trimIndent(),
        RowMapper { rs, _ -> RoleCode.valueOf(rs.getString("effective_code")) }, userId, unitId,
    )

    fun hasActiveMembership(userId: UUID, unitId: UUID): Boolean = jdbc.queryForObject(
        "SELECT EXISTS (SELECT 1 FROM unit_memberships WHERE user_id = ? AND unit_id = ? AND status = 'ACTIVE')",
        Boolean::class.java, userId, unitId,
    ) ?: false

    fun membershipsForUser(userId: UUID): List<MembershipView> {
        val memberships = jdbc.query(
            """SELECT m.id, m.unit_id, u.name AS unit_name, u.town
               FROM unit_memberships m JOIN osp_units u ON u.id = m.unit_id
               WHERE m.user_id = ? AND m.status = 'ACTIVE' ORDER BY u.name""".trimIndent(),
            RowMapper { rs, _ -> MembershipView(
                rs.getObject("id", UUID::class.java), rs.getObject("unit_id", UUID::class.java),
                rs.getString("unit_name"), rs.getString("town"), emptyList(),
            ) }, userId,
        )
        return memberships.map { it.copy(roles = userRoles(it.id)) }
    }

    fun members(unitId: UUID): List<MemberView> {
        val members = jdbc.query(
            """SELECT m.id AS membership_id, u.id AS user_id, u.full_name, u.email, m.status
               FROM unit_memberships m JOIN users u ON u.id = m.user_id
               WHERE m.unit_id = ? ORDER BY u.full_name""".trimIndent(),
            RowMapper { rs, _ -> MemberView(
                rs.getObject("membership_id", UUID::class.java), rs.getObject("user_id", UUID::class.java),
                rs.getString("full_name"), rs.getString("email"), rs.getString("status"), emptyList(),
            ) }, unitId,
        )
        return members.map { it.copy(roles = userRoles(it.membershipId)) }
    }

    fun createUnit(name: String, town: String, actorId: UUID): UUID {
        val id = createUnit(name, town)
        audit(id, actorId, "UNIT_CREATED", "osp_units", id)
        return id
    }

    fun updateMemberRoles(membershipId: UUID, roles: Set<RoleCode>, actorId: UUID) {
        val unitId = jdbc.queryForObject("SELECT unit_id FROM unit_memberships WHERE id = ?", UUID::class.java, membershipId)
            ?: throw org.springframework.web.server.ResponseStatusException(org.springframework.http.HttpStatus.NOT_FOUND)
        jdbc.update("UPDATE membership_roles SET valid_until = CURRENT_DATE - INTERVAL '1 day' WHERE membership_id = ? AND valid_until IS NULL", membershipId)
        roles.forEach { assignRole(membershipId, it, actorId) }
        audit(unitId, actorId, "MEMBER_ROLES_UPDATED", "unit_memberships", membershipId)
    }

    fun requireMembershipInUnit(membershipId: UUID, unitId: UUID) {
        val belongs = jdbc.queryForObject(
            "SELECT EXISTS (SELECT 1 FROM unit_memberships WHERE id = ? AND unit_id = ?)",
            Boolean::class.java, membershipId, unitId,
        ) ?: false
        if (!belongs) throw org.springframework.web.server.ResponseStatusException(org.springframework.http.HttpStatus.NOT_FOUND)
    }

    fun deactivateMember(membershipId: UUID, actorId: UUID) {
        val unitId = jdbc.queryForObject("SELECT unit_id FROM unit_memberships WHERE id = ?", UUID::class.java, membershipId)
            ?: throw org.springframework.web.server.ResponseStatusException(org.springframework.http.HttpStatus.NOT_FOUND)
        jdbc.update("UPDATE unit_memberships SET status = 'INACTIVE', left_at = CURRENT_DATE WHERE id = ?", membershipId)
        jdbc.update("UPDATE membership_roles SET valid_until = CURRENT_DATE - INTERVAL '1 day' WHERE membership_id = ? AND valid_until IS NULL", membershipId)
        audit(unitId, actorId, "MEMBER_DEACTIVATED", "unit_memberships", membershipId)
    }

    fun createEvent(unitId: UUID, actorId: UUID, request: CreateEventRequest): EventView {
        val id = UUID.randomUUID()
        jdbc.update(
            """INSERT INTO events (id, unit_id, title, event_type, starts_at, ends_at, location, created_by_user_id)
               VALUES (?, ?, ?, ?, ?, ?, ?, ?)""".trimIndent(),
            id, unitId, request.title.trim(), request.eventType.trim(), request.startsAt, request.endsAt,
            request.location.trim(), actorId,
        )
        audit(unitId, actorId, "EVENT_CREATED", "events", id)
        return eventById(id)!!
    }

    fun events(unitId: UUID): List<EventView> = jdbc.query(
        """SELECT id, title, event_type, starts_at, ends_at, location, status
           FROM events WHERE unit_id = ? ORDER BY starts_at""".trimIndent(),
        eventMapper, unitId,
    )

    fun createVehicle(unitId: UUID, actorId: UUID, request: CreateVehicleRequest): VehicleView {
        require(request.seats == null || request.seats > 0) { "Liczba miejsc musi być większa od zera." }
        val id = UUID.randomUUID()
        jdbc.update(
            """INSERT INTO vehicles (id, unit_id, call_sign, name, category, registration, seats)
               VALUES (?, ?, ?, ?, ?, ?, ?)""".trimIndent(),
            id, unitId, request.callSign.trim(), request.name.trim(), request.category.trim(), request.registration?.trim(), request.seats,
        )
        audit(unitId, actorId, "VEHICLE_CREATED", "vehicles", id)
        return vehicleById(id)!!
    }

    fun vehicles(unitId: UUID): List<VehicleView> = jdbc.query(
        """SELECT id, call_sign, name, category, registration, seats, status
           FROM vehicles WHERE unit_id = ? AND status <> 'RETIRED' ORDER BY call_sign""".trimIndent(),
        vehicleMapper, unitId,
    )

    fun createTrip(unitId: UUID, actorId: UUID, request: CreateTripRequest): TripView {
        val id = UUID.randomUUID()
        jdbc.update(
            """INSERT INTO trips (id, unit_id, incident_type, occurred_at, address, details, created_by_user_id)
               VALUES (?, ?, ?, ?, ?, ?, ?)""".trimIndent(),
            id, unitId, request.incidentType.trim(), request.occurredAt, request.address?.trim(), request.details?.trim(), actorId,
        )
        audit(unitId, actorId, "TRIP_CREATED", "trips", id)
        return tripById(id)!!
    }

    fun trips(unitId: UUID): List<TripView> = jdbc.query(
        """SELECT id, incident_no, incident_type, occurred_at, address, details, status
           FROM trips WHERE unit_id = ? ORDER BY occurred_at DESC""".trimIndent(),
        tripMapper, unitId,
    )

    private fun eventById(id: UUID): EventView? = jdbc.query("SELECT id, title, event_type, starts_at, ends_at, location, status FROM events WHERE id = ?", eventMapper, id).firstOrNull()
    private fun vehicleById(id: UUID): VehicleView? = jdbc.query("SELECT id, call_sign, name, category, registration, seats, status FROM vehicles WHERE id = ?", vehicleMapper, id).firstOrNull()
    private fun tripById(id: UUID): TripView? = jdbc.query("SELECT id, incident_no, incident_type, occurred_at, address, details, status FROM trips WHERE id = ?", tripMapper, id).firstOrNull()

    private fun audit(unitId: UUID, actorId: UUID, action: String, entityType: String, entityId: UUID) {
        jdbc.update(
            "INSERT INTO audit_log (id, unit_id, actor_user_id, action, entity_type, entity_id) VALUES (?, ?, ?, ?, ?, ?)",
            UUID.randomUUID(), unitId, actorId, action, entityType, entityId,
        )
    }

    private fun userRow(rs: ResultSet) = UserRecord(
        rs.getObject("id", UUID::class.java), rs.getString("email"), rs.getString("full_name"),
        rs.getString("password_hash"), rs.getBoolean("active"),
    )

    private fun instant(rs: ResultSet, column: String): OffsetDateTime? =
        rs.getTimestamp(column)?.toInstant()?.atOffset(ZoneOffset.UTC)

    private val eventMapper = RowMapper { rs, _ -> EventView(
        rs.getObject("id", UUID::class.java), rs.getString("title"), rs.getString("event_type"),
        instant(rs, "starts_at")!!, instant(rs, "ends_at"), rs.getString("location"), rs.getString("status"),
    ) }
    private val vehicleMapper = RowMapper { rs, _ -> VehicleView(
        rs.getObject("id", UUID::class.java), rs.getString("call_sign"), rs.getString("name"), rs.getString("category"),
        rs.getString("registration"), rs.getObject("seats")?.let { (it as Number).toInt() }, rs.getString("status"),
    ) }
    private val tripMapper = RowMapper { rs, _ -> TripView(
        rs.getObject("id", UUID::class.java), rs.getLong("incident_no"), rs.getString("incident_type"),
        instant(rs, "occurred_at")!!, rs.getString("address"), rs.getString("details"), rs.getString("status"),
    ) }
}
