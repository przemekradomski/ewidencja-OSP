package pl.ewideniaosp.backend.api

import jakarta.validation.Valid
import org.springframework.security.core.annotation.AuthenticationPrincipal
import org.springframework.security.oauth2.jwt.Jwt
import org.springframework.web.bind.annotation.GetMapping
import org.springframework.web.bind.annotation.DeleteMapping
import org.springframework.web.bind.annotation.PathVariable
import org.springframework.web.bind.annotation.PostMapping
import org.springframework.web.bind.annotation.PutMapping
import org.springframework.web.bind.annotation.RequestBody
import org.springframework.web.bind.annotation.RequestMapping
import org.springframework.web.bind.annotation.RestController
import pl.ewideniaosp.backend.service.UnitService
import java.util.UUID

@RestController
@RequestMapping("/api/v1/admin/units")
class AdminController(private val unitService: UnitService) {
    @GetMapping
    fun units(@AuthenticationPrincipal jwt: Jwt) = unitService.adminUnits(userId(jwt))

    @PostMapping
    fun createUnit(@AuthenticationPrincipal jwt: Jwt, @Valid @RequestBody request: CreateUnitRequest) =
        unitService.createUnit(userId(jwt), request)
}

@RestController
@RequestMapping("/api/v1/units/{unitId}")
class UnitController(private val unitService: UnitService) {
    @GetMapping("/members")
    fun members(@PathVariable unitId: UUID, @AuthenticationPrincipal jwt: Jwt) =
        unitService.members(userId(jwt), unitId)

    @PostMapping("/members")
    fun createMember(
        @PathVariable unitId: UUID,
        @AuthenticationPrincipal jwt: Jwt,
        @Valid @RequestBody request: CreateMemberRequest,
    ) = unitService.createMember(userId(jwt), unitId, request)

    @PutMapping("/members/{membershipId}/roles")
    fun updateMemberRoles(
        @PathVariable unitId: UUID,
        @PathVariable membershipId: UUID,
        @AuthenticationPrincipal jwt: Jwt,
        @Valid @RequestBody request: UpdateMemberRolesRequest,
    ) = unitService.updateMemberRoles(userId(jwt), unitId, membershipId, request)

    @DeleteMapping("/members/{membershipId}")
    fun deleteMember(
        @PathVariable unitId: UUID,
        @PathVariable membershipId: UUID,
        @AuthenticationPrincipal jwt: Jwt,
    ) = unitService.deleteMember(userId(jwt), unitId, membershipId)

    @GetMapping("/events")
    fun events(@PathVariable unitId: UUID, @AuthenticationPrincipal jwt: Jwt) =
        unitService.events(userId(jwt), unitId)

    @PostMapping("/events")
    fun createEvent(
        @PathVariable unitId: UUID,
        @AuthenticationPrincipal jwt: Jwt,
        @Valid @RequestBody request: CreateEventRequest,
    ) = unitService.createEvent(userId(jwt), unitId, request)

    @GetMapping("/vehicles")
    fun vehicles(@PathVariable unitId: UUID, @AuthenticationPrincipal jwt: Jwt) =
        unitService.vehicles(userId(jwt), unitId)

    @PostMapping("/vehicles")
    fun createVehicle(
        @PathVariable unitId: UUID,
        @AuthenticationPrincipal jwt: Jwt,
        @Valid @RequestBody request: CreateVehicleRequest,
    ) = unitService.createVehicle(userId(jwt), unitId, request)

    @GetMapping("/trips")
    fun trips(@PathVariable unitId: UUID, @AuthenticationPrincipal jwt: Jwt) =
        unitService.trips(userId(jwt), unitId)

    @PostMapping("/trips")
    fun createTrip(
        @PathVariable unitId: UUID,
        @AuthenticationPrincipal jwt: Jwt,
        @Valid @RequestBody request: CreateTripRequest,
    ) = unitService.createTrip(userId(jwt), unitId, request)
}

private fun userId(jwt: Jwt) = UUID.fromString(jwt.getClaimAsString("uid"))
