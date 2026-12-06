package pl.ewideniaosp.backend

import org.springframework.boot.autoconfigure.SpringBootApplication
import org.springframework.boot.runApplication

@SpringBootApplication
class OspApiApplication

fun main(args: Array<String>) {
    runApplication<OspApiApplication>(*args)
}
