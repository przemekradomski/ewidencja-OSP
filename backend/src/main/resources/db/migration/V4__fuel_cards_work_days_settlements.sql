-- V4: fuel cards, work days, settlement reports (meldunki ekwiwalentu)

CREATE TABLE IF NOT EXISTS fuel_cards (
    id UUID PRIMARY KEY,
    unit_id UUID NOT NULL REFERENCES osp_units(id),
    vehicle_name VARCHAR(160) NOT NULL,
    card_number VARCHAR(40) NOT NULL,
    monthly_limit_liters NUMERIC(10,2),
    used_liters NUMERIC(10,2) NOT NULL DEFAULT 0,
    month_label VARCHAR(40) NOT NULL,
    status VARCHAR(24) NOT NULL DEFAULT 'DO_ROZLICZENIA'
        CHECK (status IN ('AKTYWNA', 'DO_ROZLICZENIA', 'ROZLICZONA')),
    created_by_user_id UUID NOT NULL REFERENCES users(id),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS work_days (
    id UUID PRIMARY KEY,
    unit_id UUID NOT NULL REFERENCES osp_units(id),
    title VARCHAR(180) NOT NULL,
    work_date DATE NOT NULL,
    hours NUMERIC(6,2) NOT NULL,
    people_count INTEGER NOT NULL CHECK (people_count > 0),
    status VARCHAR(24) NOT NULL DEFAULT 'DO_ZATWIERDZENIA'
        CHECK (status IN ('DO_ZATWIERDZENIA', 'ZATWIERDZONY')),
    created_by_user_id UUID NOT NULL REFERENCES users(id),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS settlements (
    id UUID PRIMARY KEY,
    unit_id UUID NOT NULL REFERENCES osp_units(id),
    title VARCHAR(200) NOT NULL,
    details TEXT,
    amount_pln NUMERIC(10,2) NOT NULL DEFAULT 0,
    status VARCHAR(24) NOT NULL DEFAULT 'DO_ROZLICZENIA'
        CHECK (status IN ('DO_ROZLICZENIA', 'WYSLANY', 'ROZLICZONY')),
    created_by_user_id UUID NOT NULL REFERENCES users(id),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_fuel_cards_unit_created ON fuel_cards(unit_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_work_days_unit_date ON work_days(unit_id, work_date DESC);
CREATE INDEX IF NOT EXISTS idx_settlements_unit_created ON settlements(unit_id, created_at DESC);
