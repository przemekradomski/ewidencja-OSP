#!/usr/bin/env python3
"""Check the configured PostgreSQL connection with a read-only query."""

from pathlib import Path
import sys
from urllib.parse import urlparse


def load_env(path):
    values = {}
    if not path.is_file():
        return values

    for line in path.read_text(encoding="utf-8").splitlines():
        line = line.strip()
        if not line or line.startswith("#") or "=" not in line:
            continue
        key, value = line.split("=", 1)
        value = value.strip()
        if len(value) >= 2 and value[0] == value[-1] and value[0] in "\"'":
            value = value[1:-1]
        values[key.strip()] = value
    return values


def main():
    backend_env = Path(__file__).resolve().parents[1] / ".env"
    env = load_env(backend_env)
    database_url = env.get("DB_URL", "")
    database_username = env.get("DB_USERNAME", "")
    if not database_url or not database_username:
        print("Ustaw DB_URL i DB_USERNAME w backend/.env.", file=sys.stderr)
        return 2
    parsed = urlparse(database_url.removeprefix("jdbc:"))
    if not parsed.hostname or not parsed.path.strip("/"):
        print("Nieprawidłowy DB_URL w backend/.env.", file=sys.stderr)
        return 2

    try:
        import psycopg
    except ImportError:
        print(
            'Brak biblioteki psycopg. Zainstaluj ją poleceniem: '
            'python -m pip install "psycopg[binary]"',
            file=sys.stderr,
        )
        return 2

    try:
        with psycopg.connect(
            host=parsed.hostname,
            port=parsed.port or 5432,
            dbname=parsed.path.strip("/"),
            user=database_username,
            password=env.get("DB_PASSWORD", ""),
            connect_timeout=5,
        ) as connection:
            with connection.cursor() as cursor:
                cursor.execute("SELECT 1")
                result = cursor.fetchone()[0]
        print(f"Połączenie z bazą danych poszło pomyślnie")
        return 0
    except Exception as error:
        print(f"Nie udało się połączyć z PostgreSQL: {error}", file=sys.stderr)
        return 1


if __name__ == "__main__":
    raise SystemExit(main())
