-- I² Universe PostgreSQL + Supabase RLS Schema Migration
-- Enforces strict two-partner access and owner isolation on private tables.

CREATE TABLE IF NOT EXISTS partner_profiles (
  id UUID PRIMARY KEY,
  username TEXT UNIQUE NOT NULL CHECK (username IN ('idriss', 'imane')),
  display_name TEXT NOT NULL,
  preferred_lang TEXT NOT NULL DEFAULT 'en',
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS consent_settings (
  username TEXT PRIMARY KEY CHECK (username IN ('idriss', 'imane')),
  gps_distance BOOLEAN NOT NULL DEFAULT FALSE,
  gps_map BOOLEAN NOT NULL DEFAULT FALSE,
  gps_precision TEXT NOT NULL DEFAULT 'approximate',
  mood_visibility BOOLEAN NOT NULL DEFAULT TRUE,
  availability_visibility BOOLEAN NOT NULL DEFAULT TRUE,
  read_receipts BOOLEAN NOT NULL DEFAULT TRUE,
  cycle_next_period BOOLEAN NOT NULL DEFAULT FALSE,
  cycle_phase BOOLEAN NOT NULL DEFAULT FALSE,
  cycle_wellness BOOLEAN NOT NULL DEFAULT FALSE,
  cycle_symptoms BOOLEAN NOT NULL DEFAULT FALSE,
  cycle_support BOOLEAN NOT NULL DEFAULT FALSE,
  emergency_card_visible BOOLEAN NOT NULL DEFAULT FALSE,
  consent_version INTEGER NOT NULL DEFAULT 1,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS private_cycle_logs (
  id BIGSERIAL PRIMARY KEY,
  owner_username TEXT NOT NULL CHECK (owner_username = 'imane'),
  start_date DATE NOT NULL,
  end_date DATE,
  flow TEXT NOT NULL,
  notes TEXT DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS journals (
  id BIGSERIAL PRIMARY KEY,
  author_username TEXT NOT NULL CHECK (author_username IN ('idriss', 'imane')),
  category TEXT NOT NULL,
  visibility TEXT NOT NULL CHECK (visibility IN ('private', 'shared_now', 'scheduled')),
  unlock_date DATE,
  title TEXT NOT NULL,
  body TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS vault_documents (
  id BIGSERIAL PRIMARY KEY,
  owner_username TEXT NOT NULL CHECK (owner_username IN ('idriss', 'imane')),
  visibility TEXT NOT NULL CHECK (visibility IN ('private', 'shared')),
  doc_type TEXT NOT NULL,
  title TEXT NOT NULL,
  reference_number TEXT DEFAULT '',
  notes TEXT DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS emergency_cards (
  owner_username TEXT PRIMARY KEY CHECK (owner_username IN ('idriss', 'imane')),
  blood_type TEXT DEFAULT '',
  allergies TEXT DEFAULT '',
  medications TEXT DEFAULT '',
  emergency_contact TEXT DEFAULT '',
  important_notes TEXT DEFAULT '',
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE private_cycle_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE journals ENABLE ROW LEVEL SECURITY;
ALTER TABLE vault_documents ENABLE ROW LEVEL SECURITY;
ALTER TABLE emergency_cards ENABLE ROW LEVEL SECURITY;

-- Strict Owner-Only Policy for Imane's raw cycle records
CREATE POLICY cycle_owner_only ON private_cycle_logs
  FOR ALL USING (auth.jwt() ->> 'username' = 'imane');

-- Private journals strictly blocked unless author or shared_now/unlocked
CREATE POLICY journals_visibility_policy ON journals
  FOR SELECT USING (
    author_username = (auth.jwt() ->> 'username')
    OR visibility = 'shared_now'
    OR (visibility = 'scheduled' AND unlock_date <= CURRENT_DATE)
  );

-- Private vault isolation
CREATE POLICY vault_visibility_policy ON vault_documents
  FOR SELECT USING (
    owner_username = (auth.jwt() ->> 'username')
    OR visibility = 'shared'
  );

-- Consent-gated emergency card visibility
CREATE POLICY emergency_card_consent_policy ON emergency_cards
  FOR SELECT USING (
    owner_username = (auth.jwt() ->> 'username')
    OR EXISTS (
      SELECT 1 FROM consent_settings c
      WHERE c.username = emergency_cards.owner_username
        AND c.emergency_card_visible = TRUE
    )
  );
