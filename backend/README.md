# Backend Ewidencji OSP

REST API w Kotlinie i Spring Boot 4.2 z bazą PostgreSQL. Schemat tworzy Flyway podczas uruchomienia.

## Wymagania

- JDK 26 (kod wynikowy jest ustawiony na Java 21)
- Docker Desktop z Compose

## Uruchomienie lokalne na Windows

Upewnij się, że plik `.env` istnieje w katalogu `backend`. W PowerShellu, w tym katalogu, uruchom:

```powershell
docker compose up -d db
.\gradlew.bat bootRun
```

Kontener PostgreSQL jest dostępny na porcie skonfigurowanym w `backend/.env`. W tym pliku ustaw `DB_URL` oraz `DB_USERNAME`. API działa pod `http://localhost:8080`. Z emulatora Androida użyj adresu `http://10.0.2.2:8080`.

## Pierwsze uruchomienie

Pierwsze konto administratora i prezesa oraz jednostkę utwórz z konsoli skryptem. Klucz `OSP_BOOTSTRAP_KEY` jest pobierany z `backend/.env` przez bezpieczne pytanie w terminalu:

```powershell
python .\create_admin.py --bootstrap
```

Skrypt tworzy jednostkę i pierwsze konto Administratora/Prezesa. Dla bazy, która jest już skonfigurowana, utwórz kolejne konto administratora poleceniem:

```powershell
python .\create_admin.py
```

W tym trybie zaloguj się istniejącym kontem administratora, wybierz jednostkę i wpisz dane nowego konta. Skrypt łączy się z API i nie potrzebuje haseł do bazy. Używa biblioteki standardowej Pythona.

Bootstrap działa tylko wtedy, gdy baza nie zawiera jeszcze jednostki. Można go też wywołać bezpośrednio przez API:

```http
POST /api/v1/auth/bootstrap
Content-Type: application/json

{
  "bootstrapKey": "wartość OSP_BOOTSTRAP_KEY",
  "unitName": "OSP Wołomin",
  "town": "Wołomin",
  "fullName": "Imię i nazwisko",
  "email": "prezes@example.org",
  "password": "co najmniej 12 znaków"
}
```

Endpoint działa tylko wtedy, gdy baza nie zawiera jeszcze jednostki. Zwrócony token Bearer wysyłaj w nagłówku `Authorization`.

## Główne endpointy

- `POST /api/v1/auth/login` — logowanie i pobranie tokenu.
- `GET /api/v1/me` — konto, jednostki i role.
- `/api/v1/units/{unitId}/members` — lista członków (prezes, naczelnik lub opiekun MDP) i dodawanie członków (prezes lub naczelnik).
- `/api/v1/units/{unitId}/events` — wydarzenia; dodawanie przez prezesa, naczelnika lub opiekuna MDP.
- `/api/v1/units/{unitId}/vehicles` — wozy; dodawanie przez prezesa lub naczelnika.
- `/api/v1/units/{unitId}/trips` — ewidencja wyjazdów dla członków OSP, prezesa i naczelnika.

Role są przypisane do członkostwa w jednostce. Jedna osoba może mieć kilka ról. Nowe hasła są przechowywane jako PBKDF2-HMAC-SHA256 z unikalną solą i 600 000 iteracji; logowanie obsługuje też istniejące skróty BCrypt. Tokeny JWT są ważne przez godzinę.

Wartości w `.env.example` służą wyłącznie do lokalnego uruchomienia. Wdrożenie publiczne wymaga osobnych haseł, kluczy i HTTPS.
