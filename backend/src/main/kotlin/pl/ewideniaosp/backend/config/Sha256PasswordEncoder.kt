package pl.ewideniaosp.backend.config

import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder
import org.springframework.security.crypto.password.PasswordEncoder
import java.security.MessageDigest
import java.security.SecureRandom
import java.util.Base64
import javax.crypto.SecretKeyFactory
import javax.crypto.spec.PBEKeySpec

/** PBKDF2-HMAC-SHA256 password hashing, with support for existing BCrypt hashes. */
class Sha256PasswordEncoder : PasswordEncoder {
    private val random = SecureRandom()
    private val legacyEncoder = BCryptPasswordEncoder()

    override fun encode(rawPassword: CharSequence?): String? {
        requireNotNull(rawPassword) { "rawPassword cannot be null" }
        val salt = ByteArray(SALT_BYTES).also(random::nextBytes)
        val derivedKey = derive(rawPassword, salt, ITERATIONS)
        return "$PREFIX\$$ITERATIONS\$${Base64.getEncoder().withoutPadding().encodeToString(salt)}\$${Base64.getEncoder().withoutPadding().encodeToString(derivedKey)}"
    }

    override fun matches(rawPassword: CharSequence?, encodedPassword: String?): Boolean {
        if (rawPassword == null || encodedPassword == null) return false
        if (encodedPassword.startsWith("$2a$") || encodedPassword.startsWith("$2b$") || encodedPassword.startsWith("$2y$")) {
            return legacyEncoder.matches(rawPassword, encodedPassword)
        }

        val parts = encodedPassword.split('$')
        if (parts.size != 4 || parts[0] != PREFIX) return false
        val iterations = parts[1].toIntOrNull() ?: return false
        if (iterations !in MIN_ITERATIONS..MAX_ITERATIONS) return false

        return try {
            val salt = Base64.getDecoder().decode(parts[2])
            val expected = Base64.getDecoder().decode(parts[3])
            if (salt.size != SALT_BYTES || expected.size != KEY_BYTES) return false
            MessageDigest.isEqual(expected, derive(rawPassword, salt, iterations))
        } catch (_: IllegalArgumentException) {
            false
        }
    }

    private fun derive(password: CharSequence, salt: ByteArray, iterations: Int): ByteArray {
        val spec = PBEKeySpec(password.toString().toCharArray(), salt, iterations, KEY_BYTES * 8)
        return try {
            SecretKeyFactory.getInstance("PBKDF2WithHmacSHA256").generateSecret(spec).encoded
        } finally {
            spec.clearPassword()
        }
    }

    private companion object {
        const val PREFIX = "pbkdf2-sha256"
        const val ITERATIONS = 600_000
        const val MIN_ITERATIONS = 100_000
        const val MAX_ITERATIONS = 2_000_000
        const val SALT_BYTES = 16
        const val KEY_BYTES = 32
    }
}
