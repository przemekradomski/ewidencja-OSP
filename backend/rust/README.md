# Backend OSP w Rust

Serwer używa Axum i PostgreSQL przez SQLx. Zachowuje prefiks `/api/v1` oraz nazwy pól JSON używane przez aplikację i skrypt `create_admin.py`.

## Układ kodu

- `src/main.rs` — konfiguracja serwera i rejestracja tras.
- `src/connect_database.rs` — połączenie z PostgreSQL i migracje schematu.
- `src/models.rs` — struktury żądań, odpowiedzi i rekordów bazy.
- `src/security.rs` — hashowanie haseł i obsługa tokenów JWT.
- `src/repository.rs` — wspólne zapytania, role, członkostwo i dziennik zmian.
- `src/handlers/` — osobne handlery logowania, administratora, członków i danych jednostki.
- `src/errors.rs`, `src/app_state.rs` — błędy API i współdzielony stan serwera.

## Uruchomienie lokalne

Zainstaluj Rust stable i Cargo, a w `backend/.env` ustaw adres właściwego serwera PostgreSQL oraz dane logowania. API zawsze wybiera bazę `ewidencja_osp`. W PowerShellu, z katalogu `backend`:

```powershell
$env:DB_URL = "jdbc:postgresql://HOST:PORT/ewidencja_osp"
$env:DB_USERNAME = "osp"
$env:DB_PASSWORD = "<database password>"
$env:JWT_SECRET = "<base64 secret, minimum 32 bytes>"
$env:OSP_BOOTSTRAP_KEY = "<bootstrap key>"
cargo run --manifest-path .\rust\Cargo.toml
```

`DB_URL` może być zwykłym URL-em PostgreSQL lub zachować prefiks `jdbc:` ze starej konfiguracji Spring. Przy pierwszym starcie API uruchamia brakujące migracje schematu.

Jeśli jednostka istnieje, ale usunięto ostatniego administratora, uruchom `python .\create_admin.py --recover` z katalogu `backend`. Skrypt użyje `OSP_BOOTSTRAP_KEY` do utworzenia albo odblokowania konta w istniejącej jednostce. Odzyskiwanie jest odrzucane, gdy w bazie istnieje aktywny Administrator.

API nasłuchuje na `0.0.0.0:8080`. `JWT_SECRET` ma być tekstem Base64 dekodującym się do co najmniej 32 bajtów. Nowe hasła są hashowane PBKDF2-HMAC-SHA256 (600 000 iteracji), a starsze skróty BCrypt nadal są akceptowane.

Obraz serwera zbudujesz z katalogu głównego repozytorium poleceniem `docker build -f backend/rust/Dockerfile -t osp-api-rust backend`.

## Migracja

Obecna aplikacja mobilna może korzystać z Rust API bez zmiany adresów endpointów. Dotychczasowy kod Kotlin został zachowany obok jako punkt odniesienia do migracji; `backend/rust` jest nową implementacją serwera.
