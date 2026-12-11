"""Konsolowy test logowania do API ewidencji OSP.

Wysyła jedną próbę POST /auth/login. Hasło jest pobierane bez echa i nie jest
zapisywane ani wyświetlane.
"""

import argparse
import getpass
import json
import os
import sys
from urllib.error import HTTPError, URLError
from urllib.request import Request, urlopen


DEFAULT_API_URL = "http://127.0.0.1:8080/api/v1"


def main() -> int:
    parser = argparse.ArgumentParser(description="Sprawdza logowanie do API ewidencji OSP.")
    parser.add_argument(
        "--url",
        default=os.getenv("OSP_API_URL", DEFAULT_API_URL),
        help=f"Adres API (domyślnie: OSP_API_URL lub {DEFAULT_API_URL})",
    )
    args = parser.parse_args()
    base_url = args.url.rstrip("/")

    email = input("E-mail: ").strip()
    password = getpass.getpass("Hasło: ")
    if not email or not password:
        print("Podaj e-mail i hasło.", file=sys.stderr)
        return 2

    request = Request(
        f"{base_url}/auth/login",
        data=json.dumps({"email": email, "password": password}).encode("utf-8"),
        headers={"Accept": "application/json", "Content-Type": "application/json"},
        method="POST",
    )
    # Nie zachowuj hasła dłużej, niż jest to potrzebne do utworzenia żądania.
    del password

    try:
        with urlopen(request, timeout=10) as response:
            json.loads(response.read().decode("utf-8"))
            print("Logowanie poszło pomyślnie")
            return 0
    except HTTPError as error:
        if error.code == 401:
            print("Niepoprawne dane logowania")
        elif error.code >= 500:
            print("Błąd połączenia z bazą danych, spróbój ponownie")
        else:
            print("Niepoprawne dane logowania")
        return 1
    except (URLError, TimeoutError, OSError) as error:
        print("Błąd połączenia z bazą danych, spróbój ponownie")
        return 1
    except (json.JSONDecodeError, UnicodeDecodeError):
        print("Błąd połączenia z bazą danych, spróbój ponownie")
        return 1


if __name__ == "__main__":
    raise SystemExit(main())
