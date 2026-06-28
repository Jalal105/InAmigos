-- ============================================================
--  InAmigos Foundation — Volunteer Portal
--  SQL Reference Schema (for PostgreSQL / MySQL migration)
--  Primary database is MongoDB (see models/Volunteer.js)
-- ============================================================

-- ── Admin Users ──────────────────────────────────────────────
CREATE TABLE admin_users (
  id            SERIAL PRIMARY KEY,
  name          VARCHAR(100)  NOT NULL,
  email         VARCHAR(150)  NOT NULL UNIQUE,
  password_hash TEXT          NOT NULL,
  role          VARCHAR(20)   NOT NULL DEFAULT 'admin'
                CHECK (role IN ('super-admin','admin')),
  created_at    TIMESTAMPTZ   NOT NULL DEFAULT NOW(),
  updated_at    TIMESTAMPTZ   NOT NULL DEFAULT NOW()
);

-- ── Volunteers ───────────────────────────────────────────────
CREATE TABLE volunteers (
  id                  SERIAL      PRIMARY KEY,
  -- Step 1: Personal
  full_name           VARCHAR(100) NOT NULL,
  email               VARCHAR(150) NOT NULL UNIQUE,
  phone               CHAR(10)     NOT NULL,
  dob                 DATE         NOT NULL,
  gender              VARCHAR(25)  NOT NULL
                      CHECK (gender IN ('Male','Female','Non-binary','Prefer not to say')),

  -- Step 2: Location & Availability
  city                VARCHAR(100) NOT NULL,
  state               VARCHAR(100) NOT NULL,
  pin_code            CHAR(6)      NOT NULL,
  availability        TEXT[]       NOT NULL,   -- e.g. {'Weekdays','Weekends'}
  hours_per_week      SMALLINT     NOT NULL CHECK (hours_per_week BETWEEN 1 AND 40),

  -- Step 3: Skills & Interests
  cause_areas         TEXT[]       NOT NULL,   -- e.g. {'Education','Environment'}
  skills              TEXT[]       DEFAULT '{}',
  languages           TEXT[]       NOT NULL,
  has_experience      BOOLEAN      NOT NULL DEFAULT FALSE,
  experience_details  TEXT,
  occupation          VARCHAR(150),

  -- Step 4: Commitment
  emergency_name      VARCHAR(100) NOT NULL,
  emergency_phone     CHAR(10)     NOT NULL,
  motivation          TEXT,
  heard_from          VARCHAR(50),

  -- Declaration
  agreed_terms        BOOLEAN      NOT NULL DEFAULT FALSE,

  -- System
  status              VARCHAR(20)  NOT NULL DEFAULT 'pending'
                      CHECK (status IN ('pending','approved','rejected')),
  admin_note          TEXT,
  registered_at       TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
  updated_at          TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

-- ── Indexes ──────────────────────────────────────────────────
CREATE INDEX idx_volunteers_email    ON volunteers (email);
CREATE INDEX idx_volunteers_status   ON volunteers (status);
CREATE INDEX idx_volunteers_reg_date ON volunteers (registered_at DESC);
CREATE INDEX idx_volunteers_city     ON volunteers (city);

-- ── Auto-update updated_at ────────────────────────────────────
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER volunteers_updated_at
  BEFORE UPDATE ON volunteers
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER admin_users_updated_at
  BEFORE UPDATE ON admin_users
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();
