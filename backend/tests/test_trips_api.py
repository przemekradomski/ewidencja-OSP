"""Testy API dla wyjazdów alarmowych (POST + GET).

Wymaga działającego serwera (domyślnie http://127.0.0.1:8080/api/v1) oraz
konta testowego z dostępem do jednostki.

Zmienne środowiskowe:
  OSP_API_URL          - adres API (domyślnie http://127.0.0.1:8080/api/v1)
  OSP_TEST_EMAIL       - e-mail użytkownika
  OSP_TEST_PASSWORD    - hasło użytkownika
  OSP_TEST_UNIT_ID     - (opcjonalnie) UUID jednostki; jeżeli brak, brany z /me

Uruchomienie:
  python backend/tests/test_trips_api.py
"""

from __future__ import annotations

import json
import os
import sys
import uuid
from urllib.error import HTTPError, URLError
from urllib.request import Request, urlopen

BASE_URL = os.getenv("OSP_API_URL", "http://127.0.0.1:8080/api/v1").rstrip("/")
EMAIL = os.getenv("OSP_TEST_EMAIL", "")
PASSWORD = os.getenv("OSP_TEST_PASSWORD", "")
UNIT_ID = os.getenv("OSP_TEST_UNIT_ID", "")

INCIDENT_TYPES = [
    "Pożar",
    "Miejscowe zagrożenie",
    "Alarm fałszywy",
    "Zabezpieczenie rejonu operacyjnego",
]


def http(method: str, path: str, token: str | None = None, body: dict | None = None):
    data = json.dumps(body).encode("utf-8") if body is not None else None
    headers = {"Accept": "application/json"}
    if data is not None:
        headers["Content-Type"] = "application/json"
    if token:
        headers["Authorization"] = f"Bearer {token}"
    req = Request(f"{BASE_URL}{path}", data=data, headers=headers, method=method)
    try:
        with urlopen(req, timeout=15) as resp:
            raw = resp.read().decode("utf-8")
            return resp.status, (json.loads(raw) if raw else None)
    except HTTPError as e:
        raw = e.read().decode("utf-8", errors="replace")
        try:
            payload = json.loads(raw)
        except Exception:
            payload = {"raw": raw}
        return e.code, payload


def assert_true(cond: bool, msg: str):
    if not cond:
        raise AssertionError(msg)


def login() -> str:
    assert_true(EMAIL and PASSWORD, "Ustaw OSP_TEST_EMAIL i OSP_TEST_PASSWORD.")
    status, payload = http("POST", "/auth/login", body={"email": EMAIL, "password": PASSWORD})
    assert_true(status == 200, f"Logowanie nieudane: {status} {payload}")
    token = payload.get("accessToken")
    assert_true(isinstance(token, str) and token, "Brak accessToken w odpowiedzi logowania.")
    return token


def resolve_unit_id(token: str) -> str:
    if UNIT_ID:
        return UNIT_ID
    status, payload = http("GET", "/me", token=token)
    assert_true(status == 200, f"/me nieudane: {status} {payload}")
    memberships = payload.get("memberships") or []
    assert_true(len(memberships) > 0, "Konto nie ma przypisanej jednostki.")
    return memberships[0]["unitId"]


def first_vehicle(token: str, unit_id: str) -> dict | None:
    status, payload = http("GET", f"/units/{unit_id}/vehicles", token=token)
    assert_true(status == 200, f"GET vehicles: oczekiwano 200, jest {status} ({payload})")
    assert_true(isinstance(payload, list), "GET vehicles powinno zwracać listę.")
    return payload[0] if payload else None


def trip_body(marker: str, vehicle: dict | None) -> dict:
    seats = vehicle.get("seats") if vehicle else 6
    max_rescuers = max(0, int(seats or 6) - 2)
    return {
        "incidentType": INCIDENT_TYPES[0],
        "occurredAt": "2026-12-18T10:00:00Z",
        "address": f"Miejsce testowe {marker}",
        "location": f"Miejsce testowe {marker}",
        "departedAt": "2026-12-18T10:00:00Z",
        "returnedAt": "2026-12-18T12:00:00Z",
        "driverName": f"Kierowca Testowy {marker}",
        "commanderName": f"Dowódca Testowy {marker}",
        "rescuers": [f"Ratownik {marker} {i + 1}" for i in range(max_rescuers)],
        "vehicleId": vehicle["id"] if vehicle and vehicle.get("id") else None,
        "details": "Test wyjazdu alarmowego",
    }


def test_trip_create_and_list(token: str, unit_id: str, vehicle: dict | None):
    status, payload = http("GET", f"/units/{unit_id}/trips", token=token)
    assert_true(status == 200, f"GET trips: oczekiwano 200, jest {status} ({payload})")
    assert_true(isinstance(payload, list), "GET trips powinno zwracać listę.")

    marker = uuid.uuid4().hex[:8]
    body = trip_body(marker, vehicle)
    status, created = http("POST", f"/units/{unit_id}/trips", token=token, body=body)
    assert_true(status == 201, f"POST trips: oczekiwano 201, jest {status} ({created})")
    expected = (
        "id", "incidentNo", "incidentType", "location", "departedAt", "returnedAt",
        "driverName", "commanderName", "rescuers",
    )
    for key in expected:
        assert_true(key in created, f"Brak pola {key} w odpowiedzi wyjazdu: {created}")
    assert_true(created["incidentType"] == body["incidentType"], "incidentType nie zgadza się.")
    assert_true(created["location"] == body["location"], "location nie zgadza się.")
    assert_true(created["driverName"] == body["driverName"], "driverName nie zgadza się.")
    assert_true(created["commanderName"] == body["commanderName"], "commanderName nie zgadza się.")
    assert_true(created["rescuers"] == body["rescuers"], "rescuers nie zgadza się.")

    status, listed = http("GET", f"/units/{unit_id}/trips", token=token)
    assert_true(status == 200, f"GET trips po POST: {status}")
    assert_true(any(item.get("id") == created["id"] for item in listed), "Utworzony wyjazd nie jest widoczny na liście GET.")

    print("  [OK] trips: POST + GET (pełne dane wyjazdu)")


def test_validation(token: str, unit_id: str, vehicle: dict | None):
    marker = uuid.uuid4().hex[:8]
    body = trip_body(marker, vehicle)
    body["incidentType"] = "Nieprawidłowy rodzaj"
    status, _ = http("POST", f"/units/{unit_id}/trips", token=token, body=body)
    assert_true(status == 400, f"Nieprawidłowy rodzaj zdarzenia powinien dać 400, jest {status}.")

    body = trip_body(marker, vehicle)
    body["location"] = ""
    status, _ = http("POST", f"/units/{unit_id}/trips", token=token, body=body)
    assert_true(status == 400, f"Brak miejsca zdarzenia powinien dać 400, jest {status}.")

    body = trip_body(marker, vehicle)
    body["driverName"] = ""
    status, _ = http("POST", f"/units/{unit_id}/trips", token=token, body=body)
    assert_true(status == 400, f"Brak kierowcy powinien dać 400, jest {status}.")

    body = trip_body(marker, vehicle)
    body["returnedAt"] = "2026-12-18T09:00:00Z"
    status, _ = http("POST", f"/units/{unit_id}/trips", token=token, body=body)
    assert_true(status == 400, f"Powrót wcześniejszy niż wyjazd powinien dać 400, jest {status}.")

    if vehicle and vehicle.get("seats"):
        body = trip_body(marker, vehicle)
        body["rescuers"] = body["rescuers"] + ["Ratownik ponad limit"]
        status, payload = http("POST", f"/units/{unit_id}/trips", token=token, body=body)
        assert_true(status == 400, f"Zbyt wielu ratowników powinno dać 400, jest {status} ({payload})")

    print("  [OK] trips: walidacja danych i limitu ratowników")


def main() -> int:
    print(f"API: {BASE_URL}")
    try:
        token = login()
        unit_id = resolve_unit_id(token)
        print(f"Jednostka: {unit_id}")
        vehicle = first_vehicle(token, unit_id)
        if vehicle:
            print(f"Pojazd testowy: {vehicle.get('callSign') or vehicle.get('name')} ({vehicle.get('seats')} miejsc)")
        else:
            print("Brak pojazdu w jednostce - testy użyją domyślnej obsady 6-osobowej.")
        test_trip_create_and_list(token, unit_id, vehicle)
        test_validation(token, unit_id, vehicle)
        print("Wszystkie testy przeszły.")
        return 0
    except (AssertionError, KeyError, TypeError) as e:
        print(f"FAIL: {e}", file=sys.stderr)
        return 1
    except (URLError, TimeoutError, OSError) as e:
        print(f"Błąd połączenia z API: {e}", file=sys.stderr)
        return 2


if __name__ == "__main__":
    raise SystemExit(main())
