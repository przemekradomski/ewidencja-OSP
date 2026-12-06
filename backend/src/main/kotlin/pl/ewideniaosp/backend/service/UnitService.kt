package pl.ewideniaosp.backend.service

import org.springframework.beans.factory.annotation.Value
import org.springframework.http.HttpStatus
import org.springframework.security.crypto.password.PasswordEncoder
import org.springframework.stereotype.Service
import org.springframework.transaction.annotation.Transactional
import org.springframework.web.server.ResponseStatusException
import pl.ewideniaosp.backend.api.*
import pl.ewideniaosp.backend.data.OspRepository
import java.util.UUID

@Service
class UnitService(
    private val repository: OspRepository,
    private val accessPolicy: AccessPolicy,
    private val passwordEncoder: PasswordEncoder,
) {
    fun members(actorId: UUID, unitId: UUID): List<MemberView> {
        accessPolicy.requireAnyRole(actorId, unitId, RoleCode.ADMIN, RoleCode.PREZES, RoleCode.NACZELNIK, RoleCode.OPIEKUN_MDP)
        return repository.members(unitId)
    }

    @Transactional
    fun createMember(actorId: UUID, unitId: UUID, request: CreateMemberRequest): MemberView {
        accessPolicy.requireAnyRole(actorId, unitId, RoleCode.PREZES, RoleCode.NACZELNIK, RoleCode.OPIEKUN_MDP)
        val actorRoles = repository.rolesForUserInUnit(actorId, unitId)
        if (RoleCode.OPIEKUN_MDP in actorRoles && RoleCode.NACZELNIK !in actorRoles && RoleCode.PREZES !in actorRoles &&
            request.roles.any { it != RoleCode.MDP }) {
            throw ResponseStatusException(HttpStatus.FORBIDDEN, "Opiekun MDP może dodawać wyłącznie członków MDP.")
        }
        if (RoleCode.PREZES !in actorRoles && !repository.isAdmin(actorId) && RoleCode.PREZES in request.roles) {
            throw ResponseStatusException(HttpStatus.FORBIDDEN, "Naczelnika nie można upoważnić do nadania roli prezesa.")
        }
        if (RoleCode.ADMIN in request.roles && !repository.isAdmin(actorId)) {
            throw ResponseStatusException(HttpStatus.FORBIDDEN, "Rola administratora może być nadana tylko przez administratora.")
        }
        if (RoleCode.MDP in request.roles && request.birthDate == null) {
            throw ResponseStatusException(HttpStatus.BAD_REQUEST, "Data urodzenia jest wymagana dla członka MDP, aby serwer mógł prawidłowo stosować próg 16 lat.")
        }
        val email = request.email.trim().lowercase()
        if (repository.emailExists(email)) {
            throw ResponseStatusException(HttpStatus.CONFLICT, "Konto z tym adresem e-mail już istnieje.")
        }
        val passwordHash = checkNotNull(passwordEncoder.encode(request.temporaryPassword))
        val userId = repository.createUser(email, request.fullName.trim(), passwordHash, request.birthDate)
        val membershipId = repository.createMembership(userId, unitId)
        request.roles.forEach { repository.assignRole(membershipId, it, actorId) }
        return MemberView(membershipId, userId, request.fullName.trim(), email, "ACTIVE", request.roles.sortedBy { it.name })
    }

    fun adminUnits(actorId: UUID): List<UnitView> {
        accessPolicy.requireAdmin(actorId)
        return repository.units()
    }

    @Transactional
    fun createUnit(actorId: UUID, request: CreateUnitRequest): UnitView {
        accessPolicy.requireAdmin(actorId)
        val id = repository.createUnit(request.name.trim(), request.town.trim(), actorId)
        return UnitView(id, request.name.trim(), request.town.trim())
    }

    @Transactional
    fun updateMemberRoles(actorId: UUID, unitId: UUID, membershipId: UUID, request: UpdateMemberRolesRequest) {
        accessPolicy.requireAnyRole(actorId, unitId, RoleCode.PREZES, RoleCode.NACZELNIK, RoleCode.ADMIN)
        if (RoleCode.ADMIN in request.roles) throw ResponseStatusException(HttpStatus.FORBIDDEN, "Roli administratora nie zmienia się z panelu jednostki.")
        if (RoleCode.PREZES in request.roles && RoleCode.PREZES !in repository.rolesForUserInUnit(actorId, unitId) && !repository.isAdmin(actorId)) {
            throw ResponseStatusException(HttpStatus.FORBIDDEN, "Tylko prezes lub administrator może nadać rolę prezesa.")
        }
        repository.requireMembershipInUnit(membershipId, unitId)
        repository.updateMemberRoles(membershipId, request.roles, actorId)
    }

    @Transactional
    fun deleteMember(actorId: UUID, unitId: UUID, membershipId: UUID) {
        accessPolicy.requireAnyRole(actorId, unitId, RoleCode.PREZES, RoleCode.NACZELNIK, RoleCode.ADMIN)
        repository.requireMembershipInUnit(membershipId, unitId)
        repository.deactivateMember(membershipId, actorId)
    }

    fun events(actorId: UUID, unitId: UUID) : List<EventView> {
        accessPolicy.requireMembership(actorId, unitId)
        return repository.events(unitId)
    }

    @Transactional
    fun createEvent(actorId: UUID, unitId: UUID, request: CreateEventRequest): EventView {
        accessPolicy.requireAnyRole(actorId, unitId, RoleCode.PREZES, RoleCode.NACZELNIK, RoleCode.OPIEKUN_MDP)
        return repository.createEvent(unitId, actorId, request)
    }

    fun vehicles(actorId: UUID, unitId: UUID): List<VehicleView> {
        accessPolicy.requireMembership(actorId, unitId)
        return repository.vehicles(unitId)
    }

    @Transactional
    fun createVehicle(actorId: UUID, unitId: UUID, request: CreateVehicleRequest): VehicleView {
        accessPolicy.requireAnyRole(actorId, unitId, RoleCode.PREZES, RoleCode.NACZELNIK)
        return repository.createVehicle(unitId, actorId, request)
    }

    fun trips(actorId: UUID, unitId: UUID): List<TripView> {
        accessPolicy.requireAnyRole(actorId, unitId, RoleCode.PREZES, RoleCode.NACZELNIK, RoleCode.CZLONEK_OSP)
        return repository.trips(unitId)
    }

    @Transactional
    fun createTrip(actorId: UUID, unitId: UUID, request: CreateTripRequest): TripView {
        accessPolicy.requireAnyRole(actorId, unitId, RoleCode.PREZES, RoleCode.NACZELNIK, RoleCode.CZLONEK_OSP)
        return repository.createTrip(unitId, actorId, request)
    }
}
