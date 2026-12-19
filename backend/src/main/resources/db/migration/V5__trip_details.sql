-- V5: alarm trip details (driver, commander, rescuers, departure/return, location)
ALTER TABLE trips ADD COLUMN IF NOT EXISTS location VARCHAR(240);
ALTER TABLE trips ADD COLUMN IF NOT EXISTS departed_at TIMESTAMPTZ;
ALTER TABLE trips ADD COLUMN IF NOT EXISTS returned_at TIMESTAMPTZ;
ALTER TABLE trips ADD COLUMN IF NOT EXISTS driver_name VARCHAR(160);
ALTER TABLE trips ADD COLUMN IF NOT EXISTS commander_name VARCHAR(160);
ALTER TABLE trips ADD COLUMN IF NOT EXISTS rescuers JSONB NOT NULL DEFAULT '[]'::jsonb;
ALTER TABLE trips ADD COLUMN IF NOT EXISTS vehicle_id UUID REFERENCES vehicles(id);

-- backfill location from address for existing rows
UPDATE trips SET location = address WHERE location IS NULL AND address IS NOT NULL;
