# Ewidencja OSP - aplikacja mobilna

Aplikacja Android/iOS zbudowana w React Native i Expo.

## Uruchomienie

1. Uruchom backend Spring Boot i bazę danych zgodnie z instrukcją w `backend/README.md`.
2. Skonfiguruj adres API. Domyślnie emulator Androida łączy się z `http://10.0.2.2:8080/api/v1`.
   Przy fizycznym telefonie ustaw w głównym katalogu plik `.env` z adresem komputera w sieci Wi-Fi, np. `EXPO_PUBLIC_API_URL=http://192.168.1.20:8080/api/v1`.
3. W katalogu projektu uruchom `npm install`, a potem `npx expo start`.
4. Zaloguj się kontem utworzonym wcześniej po stronie backendu.

Jeśli zmienisz adres API, zrestartuj Expo. W telefonie i komputerze musi działać ta sama sieć Wi-Fi; zapora systemu musi zezwalać na połączenia do backendu.

## Struktura

- `App.js` - stan aplikacji i przełączanie stron.
- `src/Components` - wspólne kontrolki i karty.
- `src/Pages` - logowanie, pulpit, wydarzenia, wyjazdy, wozy, pomoc i formularz.
- `src/api` - komunikacja REST i mapowanie odpowiedzi backendu na widoki aplikacji.
- `src/constants.js` - stałe interfejsu i kolory.
- `src/styles.js` - style React Native.

Token logowania jest przechowywany w bezpiecznym schowku urządzenia. Aplikacja pobiera profil, wydarzenia, wyjazdy i pojazdy z REST API; formularze zapisują nowe wydarzenia i wyjazdy w backendzie.

# uruchominie serwera
```bash
docker compose up --build --force-recreate api
```