package pl.ewideniaosp.backend.service

import org.springframework.beans.factory.annotation.Value
import org.springframework.http.HttpStatus
import org.springframework.security.crypto.password.PasswordEncoder
import org.springframework.stereotype.Service
import org.springframework.transaction.annotation.Transactional
import org.springframework.web.server.ResponseStatusException
import pl.ewideniaosp.backend.api.*
import pl.ewideniaosp.backend.data.OspRepository
import pl.ewideniaosp.backend.security.TokenService
import java.util.UUID

@Service
class AuthService(
    private val repository: OspRepository,
    private val passwordEncoder: PasswordEncoder,
    private val tokenService: TokenService,
    @Value("\${app.bootstrap-key}") private val bootstrapKey: String,
) {
    @Transactional
    fun bootstrap(request: BootstrapRequest): AuthResponse {
        if (bootstrapKey.isBlank() || request.bootstrapKey != bootstrapKey) {
            throw ResponseStatusException(HttpStatus.UNAUTHORIZED, "Nieprawidłowy klucz pierwszej konfiguracji.")
        }
        repository.lockForBootstrap()
        if (repository.anyUnitExists()) {
            throw ResponseStatusException(HttpStatus.CONFLICT, "Pierwsza jednostka została już skonfigurowana.")
        }
        val email = normalizeEmail(request.email)
        if (repository.emailExists(email)) {
            throw ResponseStatusException(HttpStatus.CONFLICT, "Konto z tym adresem e-mail już istnieje.")
        }

        val unitId = repository.createUnit(request.unitName.trim(), request.town.trim())
        val passwordHash = checkNotNull(passwordEncoder.encode(request.password))
        val userId = repository.createUser(email, request.fullName.trim(), passwordHash)
        val membershipId = repository.createMembership(userId, unitId)
        repository.assignRole(membershipId, RoleCode.CZLONEK_OSP, userId)
        repository.assignRole(membershipId, RoleCode.PREZES, userId)
        repository.assignRole(membershipId, RoleCode.ADMIN, userId)
        return authResponse(userId, email, request.fullName.trim())
    }

    fun login(request: LoginRequest): AuthResponse {
        val email = normalizeEmail(request.email)
        val user = repository.userByEmail(email)
        if (user == null || !user.active || !passwordEncoder.matches(request.password, user.passwordHash)) {
            throw ResponseStatusException(HttpStatus.UNAUTHORIZED, "Nieprawidłowy e-mail lub hasło.")
        }
        return authResponse(user.id, user.email, user.fullName)
    }

    fun me(userId: UUID): MeResponse {
        val user = repository.userById(userId)
            ?: throw ResponseStatusException(HttpStatus.UNAUTHORIZED, "Konto nie istnieje.")
        return MeResponse(UserView(user.id, user.email, user.fullName), repository.membershipsForUser(user.id))
    }

    private fun authResponse(userId: UUID, email: String, fullName: String): AuthResponse {
        val token = tokenService.issue(userId, email)
        return AuthResponse(token.value, expiresIn = token.expiresIn, user = UserView(userId, email, fullName))
    }

    private fun normalizeEmail(value: String) = value.trim().lowercase()
}
