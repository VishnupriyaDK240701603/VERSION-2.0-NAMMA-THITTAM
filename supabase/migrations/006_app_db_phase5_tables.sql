-- ============================================================================
-- Namma Thittam — APP DB — Phase 5 Tables
-- Run this in the APP DB Supabase SQL Editor
-- ============================================================================

-- -------------------------------------------------------
-- 1. Saved Schemes (bookmarks)
-- -------------------------------------------------------
CREATE TABLE IF NOT EXISTS saved_schemes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  scheme_id UUID NOT NULL REFERENCES schemes(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE(user_id, scheme_id)
);

CREATE INDEX IF NOT EXISTS idx_saved_schemes_user ON saved_schemes(user_id);

-- -------------------------------------------------------
-- 2. Applied Schemes (application tracker)
-- -------------------------------------------------------
CREATE TABLE IF NOT EXISTS applied_schemes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  scheme_id UUID NOT NULL REFERENCES schemes(id) ON DELETE CASCADE,
  status TEXT NOT NULL DEFAULT 'applied'
    CHECK (status IN ('applied', 'pending', 'approved', 'rejected')),
  applied_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now(),
  notes TEXT,
  UNIQUE(user_id, scheme_id)
);

CREATE INDEX IF NOT EXISTS idx_applied_schemes_user ON applied_schemes(user_id);
CREATE INDEX IF NOT EXISTS idx_applied_schemes_status ON applied_schemes(user_id, status);

-- -------------------------------------------------------
-- 3. Scheme Notes (user notes per scheme)
-- -------------------------------------------------------
CREATE TABLE IF NOT EXISTS scheme_notes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  scheme_id UUID NOT NULL REFERENCES schemes(id) ON DELETE CASCADE,
  note_content TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE(user_id, scheme_id)
);

CREATE INDEX IF NOT EXISTS idx_scheme_notes_user ON scheme_notes(user_id);

-- -------------------------------------------------------
-- 4. Enable RLS
-- -------------------------------------------------------
ALTER TABLE saved_schemes ENABLE ROW LEVEL SECURITY;
ALTER TABLE applied_schemes ENABLE ROW LEVEL SECURITY;
ALTER TABLE scheme_notes ENABLE ROW LEVEL SECURITY;

-- Allow service role full access (our app uses service role key)
CREATE POLICY "Service role full access on saved_schemes"
  ON saved_schemes FOR ALL
  USING (true) WITH CHECK (true);

CREATE POLICY "Service role full access on applied_schemes"
  ON applied_schemes FOR ALL
  USING (true) WITH CHECK (true);

CREATE POLICY "Service role full access on scheme_notes"
  ON scheme_notes FOR ALL
  USING (true) WITH CHECK (true);
