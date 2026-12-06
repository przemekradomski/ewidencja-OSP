ALTER TABLE users ADD COLUMN birth_date DATE;

INSERT INTO roles (code, name)
VALUES ('ADMIN', 'Administrator')
ON CONFLICT (code) DO NOTHING;

ALTER TABLE membership_roles
    DROP CONSTRAINT IF EXISTS membership_roles_membership_id_role_id_valid_from_key;

CREATE UNIQUE INDEX IF NOT EXISTS idx_membership_roles_active_unique
    ON membership_roles(membership_id, role_id)
    WHERE valid_until IS NULL;
