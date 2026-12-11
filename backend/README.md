# Backend Ewidencji OSP

Serwer Rust znajduje się w [`rust`](rust/README.md). Udostępnia API `/api/v1` używane przez aplikację mobilną, zapisuje dane w PostgreSQL oraz wykonuje migracje przy starcie.

## Uruchomienie lokalne na Windows

Wymagany jest Docker Desktop. W `backend/.env` ustaw `DB_URL` wskazujący serwer PostgreSQL, `DB_USERNAME`, `DB_PASSWORD`, `JWT_SECRET` (Base64, minimum 32 bajty po dekodowaniu) oraz `OSP_BOOTSTRAP_KEY`. `DB_URL` może mieć prefiks `jdbc:`, a API zawsze wybiera bazę `ewidencja_osp`. Z katalogu `backend` uruchom API:

```powershell
docker compose up -d --build api
```

Compose zbuduje serwer Rust w kontenerze, więc lokalna instalacja Cargo nie jest potrzebna. API łączy się wyłącznie z serwerem wskazanym przez `DB_URL`, a następnie z bazą `ewidencja_osp`. Lokalna usługa `db` w Compose nie jest używana przez API. Serwer nasłuchuje na `http://localhost:8080`; z emulatora Androida użyj `http://10.0.2.2:8080`.

Pierwsze konto utworzysz skryptem `python .\create_admin.py --bootstrap` z katalogu `backend`. Jeśli jednostka już istnieje, `--bootstrap` automatycznie przejdzie do odzyskiwania administratora. Możesz też uruchomić `python .\create_admin.py --recover`. Odzyskiwanie używa `OSP_BOOTSTRAP_KEY`, nie tworzy drugiej jednostki i działa tylko wtedy, gdy w bazie nie ma aktywnego administratora. Jeśli podany e-mail już istnieje, skrypt odblokuje to konto, ustawi nowe hasło i ponownie przypisze mu rolę Administratora.

Po zmianie backendu przebuduj i uruchom API: `docker compose up -d --build api` z katalogu `backend`.

## API

- `POST /api/v1/auth/bootstrap`, `POST /api/v1/auth/admin-recovery` i `POST /api/v1/auth/login` — pierwsza konfiguracja, odzyskiwanie administratora i logowanie.
- `GET /api/v1/me` — konto, jednostki i role.
- `/api/v1/admin/units` — jednostki dla administratora.
- `/api/v1/units/{unitId}/members` — członkowie, role oraz dezaktywacja członkostwa.
- `/api/v1/units/{unitId}/events`, `/vehicles` i `/trips` — wydarzenia, pojazdy i wyjazdy.

Nowe hasła są hashowane PBKDF2-HMAC-SHA256 z 600 000 iteracji; istniejące skróty BCrypt nadal działają. Tokeny JWT są ważne przez godzinę.

Źródła Kotlin/Spring Boot zachowano na czas migracji; Rust jest serwerem opisanym w instrukcji uruchomienia.
