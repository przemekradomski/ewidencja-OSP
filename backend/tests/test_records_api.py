"""Testy API dla kart paliwowych, dni gospodarczych i meldunków ekwiwalentu.

Wymaga działającego serwera (domyślnie http://127.0.0.1:8080/api/v1) oraz
kont użytkowników testowych w bazie.

Zmienne środowiskowe:
  OSP_API_URL          - adres API (domyślnie http://127.0.0.1:8080/api/v1)
  OSP_TEST_EMAIL       - e-mail użytkownika (musi mieć dostęp do jednostki)
  OSP_TEST_PASSWORD    - hasło użytkownika
  OSP_TEST_UNIT_ID     - (opcjonalnie) UUID jednostki; jeśli brak, brany z /me

Uruchomienie:
  python backend/tests/test_records_api.py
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


def test_fuel_cards(token: str, unit_id: str):
    # list
    status, payload = http("GET", f"/units/{unit_id}/fuel-cards", token=token)
    assert_true(status == 200, f"GET fuel-cards: oczekiwano 200, jest {status} ({payload})")
    assert_true(isinstance(payload, list), "GET fuel-cards powinno zwrócić listę.")

    # create
    marker = uuid.uuid4().hex[:8]
    body = {
        "vehicleName": f"Test-Woz-{marker}",
        "cardNumber": f"TEST-{marker}",
        "monthlyLimitLiters": 300.0,
        "usedLiters": 42.5,
        "monthLabel": "Maj 2026",
        "status": "DO_ROZLICZENIA",
    }
    status, created = http("POST", f"/units/{unit_id}/fuel-cards", token=token, body=body)
    assert_true(status == 201, f"POST fuel-cards: oczekiwano 201, jest {status} ({created})")
    for key in ("id", "vehicleName", "cardNumber", "monthLabel", "status", "usedLiters"):
        assert_true(key in created, f"Brak pola {key} w odpowiedzi fuel-card.")
    assert_true(created["vehicleName"] == body["vehicleName"], "vehicleName nie zgadza się.")
    assert_true(created["status"] == "DO_ROZLICZENIA", "status nie zgadza się.")

    # list contains created
    status, listed = http("GET", f"/units/{unit_id}/fuel-cards", token=token)
    assert_true(status == 200, f"GET fuel-cards po POST: {status}")
    assert_true(any(item.get("id") == created["id"] for item in listed), "Utworzona karta nie jest widoczna na liście.")

    # validation
    bad = {**body, "vehicleName": "", "cardNumber": "X", "monthLabel": "M"}
    status, _ = http("POST", f"/units/{unit_id}/fuel-cards", token=token, body=bad)
    assert_true(status == 400, f"Błędna karta powinna dać 400, jest {status}.")

    print("  [OK] fuel-cards: list/create/validation")


def test_work_days(token: str, unit_id: str):
    status, payload = http("GET", f"/units/{unit_id}/work-days", token=token)
    assert_true(status == 200, f"GET work-days: oczekiwano 200, jest {status} ({payload})")
    assert_true(isinstance(payload, list), "GET work-days powinno zwrócić listę.")

    marker = uuid.uuid4().hex[:8]
    body = {
        "title": f"Porządki test {marker}",
        "workDate": "2026-05-12",
        "hours": 6.0,
        "peopleCount": 5,
        "status": "DO_ZATWIERDZENIA",
    }
    status, created = http("POST", f"/units/{unit_id}/work-days", token=token, body=body)
    assert_true(status == 201, f"POST work-days: oczekiwano 201, jest {status} ({created})")
    for key in ("id", "title", "workDate", "hours", "peopleCount", "status"):
        assert_true(key in created, f"Brak pola {key} w odpowiedzi work-day.")
    assert_true(created["title"] == body["title"], "title nie zgadza się.")

    status, listed = http("GET", f"/units/{unit_id}/work-days", token=token)
    assert_true(status == 200, f"GET work-days po POST: {status}")
    assert_true(any(item.get("id") == created["id"] for item in listed), "Utworzony dzień gospodarczy nie jest widoczny na liście.")

    bad = {**body, "title": "X", "hours": 0, "peopleCount": 0}
    status, _ = http("POST", f"/units/{unit_id}/work-days", token=token, body=bad)
    assert_true(status == 400, f"Błędny dzień gospodarczy powinien dać 400, jest {status}.")

    print("  [OK] work-days: list/create/validation")


def test_settlements(token: str, unit_id: str):
    status, payload = http("GET", f"/units/{unit_id}/settlements", token=token)
    assert_true(status == 200, f"GET settlements: oczekiwano 200, jest {status} ({payload})")
    assert_true(isinstance(payload, list), "GET settlements powinno zwrócić listę.")

    marker = uuid.uuid4().hex[:8]
    body = {
        "title": f"Meldunek test {marker}",
        "details": "Testowy meldunek ekwiwalentu",
        "amountPln": 123.45,
        "status": "DO_ROZLICZENIA",
    }
    status, created = http("POST", f"/units/{unit_id}/settlements", token=token, body=body)
    assert_true(status == 201, f"POST settlements: oczekiwano 201, jest {status} ({created})")
    for key in ("id", "title", "amountPln", "status"):
        assert_true(key in created, f"Brak pola {key} w odpowiedzi settlement.")
    assert_true(created["title"] == body["title"], "title nie zgadza się.")

    status, listed = http("GET", f"/units/{unit_id}/settlements", token=token)
    assert_true(status == 200, f"GET settlements po POST: {status}")
    assert_true(any(item.get("id") == created["id"] for item in listed), "Utworzony meldunek nie jest widoczny na liście.")

    bad = {**body, "title": "", "amountPln": -1}
    status, _ = http("POST", f"/units/{unit_id}/settlements", token=token, body=bad)
    assert_true(status == 400, f"Błędny meldunek powinien dać 400, jest {status}.")

    print("  [OK] settlements: list/create/validation")


def main() -> int:
    print(f"API: {BASE_URL}")
    try:
        token = login()
        unit_id = resolve_unit_id(token)
        print(f"Jednostka: {unit_id}")
        test_fuel_cards(token, unit_id)
        test_work_days(token, unit_id)
        test_settlements(token, unit_id)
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
