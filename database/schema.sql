CREATE TABLE IF NOT EXISTS submissions (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  title VARCHAR(240) NOT NULL CHECK (length(trim(title)) >= 5),
  author VARCHAR(120) NOT NULL,
  email VARCHAR(254) NOT NULL,
  field VARCHAR(80) NOT NULL,
  abstract TEXT NOT NULL CHECK (length(abstract) BETWEEN 20 AND 5000),
  manuscript_url VARCHAR(2048),
  status VARCHAR(24) NOT NULL DEFAULT 'submitted' CHECK (status IN ('submitted','under_review','revision','accepted','rejected')),
  editor_note VARCHAR(2000) NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS submissions_created_idx ON submissions (created_at DESC);
