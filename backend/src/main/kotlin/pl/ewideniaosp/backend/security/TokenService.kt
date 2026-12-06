package pl.ewideniaosp.backend.security

import org.springframework.security.oauth2.jose.jws.MacAlgorithm
import org.springframework.security.oauth2.jwt.JwtClaimsSet
import org.springframework.security.oauth2.jwt.JwtEncoder
import org.springframework.security.oauth2.jwt.JwtEncoderParameters
import org.springframework.security.oauth2.jwt.JwsHeader
import org.springframework.stereotype.Service
import java.time.Duration
import java.time.Instant
import java.util.UUID

@Service
class TokenService(private val encoder: JwtEncoder) {
    private val lifetime = Duration.ofHours(1)

    fun issue(userId: UUID, email: String): IssuedToken {
        val now = Instant.now()
        val claims = JwtClaimsSet.builder()
            .issuer("osp-api")
            .subject(email)
            .issuedAt(now)
            .expiresAt(now.plus(lifetime))
            .claim("uid", userId.toString())
            .build()
        val header = JwsHeader.with(MacAlgorithm.HS256).build()
        return IssuedToken(encoder.encode(JwtEncoderParameters.from(header, claims)).tokenValue, lifetime.seconds)
    }
}

data class IssuedToken(val value: String, val expiresIn: Long)
