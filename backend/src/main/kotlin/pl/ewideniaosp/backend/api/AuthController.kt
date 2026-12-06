package pl.ewideniaosp.backend.api

import jakarta.validation.Valid
import org.springframework.security.core.annotation.AuthenticationPrincipal
import org.springframework.security.oauth2.jwt.Jwt
import org.springframework.web.bind.annotation.GetMapping
import org.springframework.web.bind.annotation.PostMapping
import org.springframework.web.bind.annotation.RequestBody
import org.springframework.web.bind.annotation.RequestMapping
import org.springframework.web.bind.annotation.RestController
import pl.ewideniaosp.backend.service.AuthService
import java.util.UUID

@RestController
@RequestMapping("/api/v1/auth")
class AuthController(private val authService: AuthService) {
    @PostMapping("/bootstrap")
    fun bootstrap(@Valid @RequestBody request: BootstrapRequest) = authService.bootstrap(request)

    @PostMapping("/login")
    fun login(@Valid @RequestBody request: LoginRequest) = authService.login(request)
}

@RestController
@RequestMapping("/api/v1")
class MeController(private val authService: AuthService) {
    @GetMapping("/me")
    fun me(@AuthenticationPrincipal jwt: Jwt) = authService.me(UUID.fromString(jwt.getClaimAsString("uid")))
}
