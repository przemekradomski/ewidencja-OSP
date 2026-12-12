-- This file is stored as UTF-8. When running it manually in psql on Windows,
-- switch the console to UTF-8 first: chcp 65001
-- and set: SET client_encoding TO 'UTF8';

-- New functional roles.
INSERT INTO roles (code, name) VALUES
    ('GOSPODARZ', 'Gospodarz OSP'),
    ('GMINA', 'Gmina')
ON CONFLICT (code) DO NOTHING;

-- Application permission catalog.
CREATE TABLE IF NOT EXISTS permissions (
    code VARCHAR(64) PRIMARY KEY,
    name VARCHAR(160) NOT NULL
);

INSERT INTO permissions (code, name) VALUES
    ('DAY_GOSPODARCZY_CREATE', 'Dodawanie dnia gospodarczego w remizie'),
    ('TRIP_CREATE', 'Dodawanie wyjazdu'),
    ('EKWIVALENT_SETTLE', U&'Rozliczanie meldunk\00F3w do ekwiwalentu'),
    ('FUEL_CARD_SETTLE', 'Rozliczanie kart paliwowych')
ON CONFLICT (code) DO NOTHING;

-- Role-to-permission mapping.
CREATE TABLE IF NOT EXISTS role_permissions (
    role_id SMALLINT NOT NULL REFERENCES roles(id) ON DELETE CASCADE,
    permission_code VARCHAR(64) NOT NULL REFERENCES permissions(code) ON DELETE CASCADE,
    PRIMARY KEY (role_id, permission_code)
);

INSERT INTO role_permissions (role_id, permission_code)
SELECT r.id, v.permission_code
FROM (VALUES
    -- Gospodarz OSP: day works at the fire station.
    ('GOSPODARZ', 'DAY_GOSPODARCZY_CREATE'),
    -- Firefighter (existing CZLONEK_OSP role): trips and equivalent settlements.
    ('CZLONEK_OSP', 'TRIP_CREATE'),
    ('CZLONEK_OSP', 'EKWIVALENT_SETTLE'),
    -- Gmina: equivalent and fuel cards.
    ('GMINA', 'EKWIVALENT_SETTLE'),
    ('GMINA', 'FUEL_CARD_SETTLE'),
    -- Prezes, naczelnik and admin keep the full scope.
    ('PREZES', 'DAY_GOSPODARCZY_CREATE'),
    ('PREZES', 'TRIP_CREATE'),
    ('PREZES', 'EKWIVALENT_SETTLE'),
    ('PREZES', 'FUEL_CARD_SETTLE'),
    ('NACZELNIK', 'DAY_GOSPODARCZY_CREATE'),
    ('NACZELNIK', 'TRIP_CREATE'),
    ('NACZELNIK', 'EKWIVALENT_SETTLE'),
    ('NACZELNIK', 'FUEL_CARD_SETTLE'),
    ('ADMIN', 'DAY_GOSPODARCZY_CREATE'),
    ('ADMIN', 'TRIP_CREATE'),
    ('ADMIN', 'EKWIVALENT_SETTLE'),
    ('ADMIN', 'FUEL_CARD_SETTLE')
) AS v(role_code, permission_code)
JOIN roles r ON r.code = v.role_code
ON CONFLICT (role_id, permission_code) DO NOTHING;
