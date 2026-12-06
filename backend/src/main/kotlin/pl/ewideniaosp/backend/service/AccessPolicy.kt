package pl.ewideniaosp.backend.service

import org.springframework.http.HttpStatus
import org.springframework.stereotype.Service
import org.springframework.web.server.ResponseStatusException
import pl.ewideniaosp.backend.api.RoleCode
import pl.ewideniaosp.backend.data.OspRepository
import java.util.UUID

@Service
class AccessPolicy(private val repository: OspRepository) {
    fun requireAdmin(userId: UUID) {
        if (!repository.isAdmin(userId)) {
            throw ResponseStatusException(HttpStatus.FORBIDDEN, "Ta operacja wymaga roli administratora.")
        }
    }

    fun requireMembership(userId: UUID, unitId: UUID) {
        if (repository.isAdmin(userId)) return
        if (!repository.hasActiveMembership(userId, unitId)) {
            throw ResponseStatusException(HttpStatus.FORBIDDEN, "Brak aktywnego członkostwa w tej jednostce.")
        }
    }

    fun requireAnyRole(userId: UUID, unitId: UUID, vararg allowed: RoleCode) {
        if (repository.isAdmin(userId)) return
        val actual = repository.rolesForUserInUnit(userId, unitId)
        if (actual.none { it in allowed }) {
            throw ResponseStatusException(HttpStatus.FORBIDDEN, "Ta rola nie może wykonać tej operacji.")
        }
    }
}
