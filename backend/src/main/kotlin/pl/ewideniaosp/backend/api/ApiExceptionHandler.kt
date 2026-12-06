package pl.ewideniaosp.backend.api

import org.springframework.dao.DataIntegrityViolationException
import org.springframework.http.HttpStatus
import org.springframework.http.ResponseEntity
import org.springframework.web.bind.MethodArgumentNotValidException
import org.springframework.web.bind.annotation.ExceptionHandler
import org.springframework.web.bind.annotation.RestControllerAdvice
import org.springframework.web.server.ResponseStatusException

@RestControllerAdvice
class ApiExceptionHandler {
    @ExceptionHandler(ResponseStatusException::class)
    fun statusError(error: ResponseStatusException) = ResponseEntity
        .status(error.statusCode)
        .body(ApiError(error.reason ?: "Żądanie nie może zostać obsłużone."))

    @ExceptionHandler(DataIntegrityViolationException::class)
    fun duplicateError(error: DataIntegrityViolationException) = ResponseEntity
        .status(HttpStatus.CONFLICT)
        .body(ApiError("Rekord o podanych danych już istnieje lub narusza reguły bazy."))

    @ExceptionHandler(IllegalArgumentException::class)
    fun inputError(error: IllegalArgumentException) = ResponseEntity
        .badRequest()
        .body(ApiError(error.message ?: "Nieprawidłowe dane."))

    @ExceptionHandler(MethodArgumentNotValidException::class)
    fun validationError(error: MethodArgumentNotValidException) = ResponseEntity
        .badRequest()
        .body(ApiError("Sprawdź wymagane pola i ich format."))
}
