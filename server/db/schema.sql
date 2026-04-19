-- Run this once to set up the database tables

-- Survey responses (all submissions)
CREATE TABLE IF NOT EXISTS survey_responses (
  id           SERIAL       PRIMARY KEY,
  identity     TEXT         NOT NULL,
  pain_1       TEXT         NOT NULL,
  pain_2       TEXT,
  name         TEXT         NOT NULL,
  email        TEXT         NOT NULL,
  phone        TEXT         NOT NULL,
  organisation TEXT         NOT NULL,
  created_at   TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

-- Unique index prevents duplicate emails at the DB level (race-condition safe)
CREATE UNIQUE INDEX IF NOT EXISTS idx_survey_email_unique ON survey_responses (LOWER(email));
