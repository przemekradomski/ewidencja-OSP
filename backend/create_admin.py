#!/usr/bin/env python3
"""Create an OSP administrator through the backend API (no direct DB access)."""

import argparse
import getpass
import ipaddress
import json
import sys
import urllib.error
import urllib.parse
import urllib.request


def api_call(base_url, method, path, payload=None, token=None):
    url = base_url.rstrip("/") + path
    body = json.dumps(payload).encode("utf-8") if payload is not None else None
    headers = {"Accept": "application/json"}
    if body is not None:
        headers["Content-Type"] = "application/json"
    if token:
        headers["Authorization"] = "Bearer " + token
    request = urllib.request.Request(url, data=body, headers=headers, method=method)
    try:
        with urllib.request.urlopen(request, timeout=20) as response:
            data = response.read()
            return json.loads(data.decode("utf-8")) if data else None
    except urllib.error.HTTPError as error:
        detail = error.read().decode("utf-8", errors="replace")
        try:
            problem = json.loads(detail)
            message = problem.get("message") or problem.get("detail") or detail
        except json.JSONDecodeError:
            message = detail or str(error)
        raise RuntimeError(f"API zwróciło {error.code}: {message}") from None
    except urllib.error.URLError as error:
        raise RuntimeError(f"Nie można połączyć się z backendem: {error.reason}") from None


def ask_password(prompt):
    password = getpass.getpass(prompt)
    if not 12 <= len(password) <= 72:
        raise RuntimeError("Hasło musi mieć od 12 do 72 znaków.")
    if password != getpass.getpass("Powtórz hasło: "):
        raise RuntimeError("Podane hasła nie są takie same.")
    return password


def secure_base_url(value):
    parsed = urllib.parse.urlparse(value)
    if parsed.scheme not in ("http", "https") or not parsed.hostname:
        raise RuntimeError("Podaj pełny adres serwera, np. http://localhost:8080.")
    if parsed.scheme == "http":
        host = parsed.hostname.lower()
        is_local = host == "localhost"
        try:
            is_local = is_local or ipaddress.ip_address(host).is_loopback
        except ValueError:
            pass
        if not is_local:
            raise RuntimeError("Dla zdalnego serwera użyj HTTPS.")
    return value.rstrip("/")


def ask_account_details():
    full_name = input("Imię i nazwisko administratora: ").strip()
    email = input("E-mail administratora: ").strip()
    if not full_name or not email:
        raise RuntimeError("Imię i nazwisko oraz e-mail są wymagane.")
    password = ask_password("Hasło nowego konta (12–72 znaki): ")
    return full_name, email, password


def bootstrap_first_admin(base_url):
    print("\nPierwsza konfiguracja: utworzy jednostkę i pierwsze konto Administratora/Prezesa.")
    key = getpass.getpass("Klucz OSP_BOOTSTRAP_KEY z backend/.env: ")
    unit_name = input("Nazwa jednostki OSP: ").strip()
    town = input("Miejscowość: ").strip()
    full_name, email, password = ask_account_details()
    if not key or not unit_name or not town:
        raise RuntimeError("Klucz, nazwa jednostki i miejscowość są wymagane.")
    payload = {
        "bootstrapKey": key,
        "unitName": unit_name,
        "town": town,
        "fullName": full_name,
        "email": email,
        "password": password,
    }
    try:
        api_call(base_url, "POST", "/api/v1/auth/bootstrap", payload)
    except RuntimeError as error:
        if "API zwróciło 409" not in str(error) or "Pierwsza jednostka została już skonfigurowana" not in str(error):
            raise
        print("\nJednostka już istnieje. Próbuję odzyskać konto administratora dla istniejącej jednostki.")
        recover_admin(base_url, key, full_name, email, password)
        return
    print(f"\nUtworzono konto administratora {email} oraz jednostkę {unit_name}.")


def recover_admin(base_url, key=None, full_name=None, email=None, password=None):
    print("\nOdzyskiwanie administratora nie tworzy nowej jednostki.")
    key = key or getpass.getpass("Klucz OSP_BOOTSTRAP_KEY z backend/.env: ")
    if full_name is None or email is None or password is None:
        full_name, email, password = ask_account_details()
    if not key:
        raise RuntimeError("Klucz OSP_BOOTSTRAP_KEY jest wymagany.")
    api_call(base_url, "POST", "/api/v1/auth/admin-recovery", {
        "bootstrapKey": key,
        "fullName": full_name,
        "email": email,
        "password": password,
    })
    print(f"\nOdzyskano konto administratora {email} w istniejącej jednostce.")


def add_admin_to_existing_system(base_url):
    print("\nZaloguj się istniejącym kontem z rolą Administratora.")
    admin_email = input("E-mail obecnego administratora: ").strip()
    admin_password = getpass.getpass("Hasło obecnego administratora: ")
    login = api_call(base_url, "POST", "/api/v1/auth/login", {
        "email": admin_email,
        "password": admin_password,
    })
    token = login["accessToken"]
    units = api_call(base_url, "GET", "/api/v1/admin/units", token=token)
    if not units:
        raise RuntimeError("Nie ma jednostek. Użyj trybu --bootstrap, jeśli baza jest pusta.")

    print("\nWybierz jednostkę, do której zostanie przypisane konto administratora:")
    for index, unit in enumerate(units, start=1):
        print(f"  {index}. {unit['name']} · {unit['town']}")
    selected = input("Numer jednostki: ").strip()
    if not selected.isdigit() or not 1 <= int(selected) <= len(units):
        raise RuntimeError("Wybierz prawidłowy numer z listy.")
    unit = units[int(selected) - 1]

    full_name, email, password = ask_account_details()
    api_call(base_url, "POST", f"/api/v1/units/{unit['id']}/members", {
        "fullName": full_name,
        "email": email,
        "temporaryPassword": password,
        "roles": ["ADMIN"],
    }, token=token)
    print(f"\nUtworzono konto administratora {email} w jednostce {unit['name']}.")


def main():
    parser = argparse.ArgumentParser(description="Dodawanie kont administratora OSP przez API.")
    modes = parser.add_mutually_exclusive_group()
    modes.add_argument(
        "--bootstrap",
        action="store_true",
        help="utwórz pierwszą jednostkę i pierwsze konto administratora w pustej bazie",
    )
    modes.add_argument(
        "--recover",
        action="store_true",
        help="odzyskaj konto administratora w istniejącej jednostce, jeśli nie ma aktywnego admina",
    )
    parser.add_argument("--server", default="http://localhost:8080", help="adres backendu (domyślnie: http://localhost:8080)")
    args = parser.parse_args()
    try:
        base_url = secure_base_url(args.server)
        if args.bootstrap:
            bootstrap_first_admin(base_url)
        elif args.recover:
            recover_admin(base_url)
        else:
            print("Wybierz sposób utworzenia konta administratora:")
            print("  1. Pierwsze uruchomienie: utwórz jednostkę i pierwsze konto administratora")
            print("  2. Dodaj konto administratora do istniejącej jednostki")
            print("  3. Odzyskaj konto administratora, gdy usunięto ostatniego admina")
            mode = input("Wybór [1/2/3]: ").strip()
            if mode == "1":
                bootstrap_first_admin(base_url)
            elif mode == "2":
                add_admin_to_existing_system(base_url)
            elif mode == "3":
                recover_admin(base_url)
            else:
                raise RuntimeError("Wybierz 1, 2 albo 3.")
    except (RuntimeError, KeyError) as error:
        print(f"\nBłąd: {error}", file=sys.stderr)
        return 1
    except KeyboardInterrupt:
        print("\nPrzerwano.", file=sys.stderr)
        return 130
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
