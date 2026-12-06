# Jedna baza dla aplikacji OSP

Aplikacja mobilna i Panel sterowania korzystają z tego samego backendu Spring Boot. Backend jest jedynym elementem, który łączy się bezpośrednio z PostgreSQL; adres bazy ustaw w `backend/.env` przez `DB_URL`. Obie aplikacje zobaczą te same dane, jeśli łączą się z tym samym adresem API.

## Lokalnie na tym komputerze

1. Uruchom PostgreSQL i backend zgodnie z instrukcją w `backend/README.md`.
2. Panel sterowania może używać domyślnego adresu `http://localhost:8080`.
3. Dla emulatora Androida skopiuj główny `.env.example` do `.env`. Aplikacja mobilna użyje `http://10.0.2.2:8080/api/v1`, czyli tego samego backendu widzianego z emulatora. Po zmianie adresu uruchom ponownie Expo.

`localhost` w Panelu i `10.0.2.2` w emulatorze są różnymi adresami dostępu, ale w tej konfiguracji prowadzą do backendu działającego na tym samym komputerze.

## Telefon lub inny komputer w sieci

Ustaw w głównym `.env` adres API komputera, na którym działa backend, na przykład `EXPO_PUBLIC_API_URL=http://192.168.1.20:8080/api/v1`. W Panelu sterowania wpisz ten sam adres komputera z pominięciem końcówki `/api/v1`, na przykład `http://192.168.1.20:8080`. Zastąp przykładowy adres właściwym adresem komputera. Oba urządzenia muszą mieć dostęp do tej samej sieci.

W środowisku produkcyjnym skonfiguruj publiczny adres API i HTTPS; nie udostępniaj portu PostgreSQL aplikacjom klienckim.
