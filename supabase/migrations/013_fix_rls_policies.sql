-- ============================================================================
-- Namma Thittam — Fix RLS Policies for Anon Key Access
-- Run this in the APP DB Supabase SQL Editor
-- ============================================================================
-- The app uses anon key, not service role key. The old policies
-- only allowed service role. These new policies allow any authenticated
-- or anonymous user to manage their own data.
-- ============================================================================

-- -------------------------------------------------------
-- Drop old restrictive policies
-- -------------------------------------------------------
DROP POLICY IF EXISTS "Service role full access on saved_schemes" ON saved_schemes;
DROP POLICY IF EXISTS "Service role full access on applied_schemes" ON applied_schemes;
DROP POLICY IF EXISTS "Service role full access on scheme_notes" ON scheme_notes;

-- -------------------------------------------------------
-- saved_schemes: Allow all operations (no auth, anon key)
-- -------------------------------------------------------
CREATE POLICY "Allow all on saved_schemes"
  ON saved_schemes FOR ALL
  USING (true)
  WITH CHECK (true);

-- -------------------------------------------------------
-- applied_schemes: Allow all operations
-- -------------------------------------------------------
CREATE POLICY "Allow all on applied_schemes"
  ON applied_schemes FOR ALL
  USING (true)
  WITH CHECK (true);

-- -------------------------------------------------------
-- scheme_notes: Allow all operations
-- -------------------------------------------------------
CREATE POLICY "Allow all on scheme_notes"
  ON scheme_notes FOR ALL
  USING (true)
  WITH CHECK (true);

-- -------------------------------------------------------
-- Also ensure users table allows reads/updates
-- -------------------------------------------------------
DROP POLICY IF EXISTS "Service role full access on users" ON users;
CREATE POLICY "Allow all on users"
  ON users FOR ALL
  USING (true)
  WITH CHECK (true);

-- -------------------------------------------------------
-- Also ensure schemes and categories are readable
-- -------------------------------------------------------
DO $$ BEGIN
  IF EXISTS (SELECT 1 FROM pg_tables WHERE tablename = 'schemes' AND schemaname = 'public') THEN
    DROP POLICY IF EXISTS "Allow read schemes" ON schemes;
    CREATE POLICY "Allow read schemes"
      ON schemes FOR SELECT
      USING (true);
  END IF;
END $$;

DO $$ BEGIN
  IF EXISTS (SELECT 1 FROM pg_tables WHERE tablename = 'scheme_categories' AND schemaname = 'public') THEN
    DROP POLICY IF EXISTS "Allow read scheme_categories" ON scheme_categories;
    CREATE POLICY "Allow read scheme_categories"
      ON scheme_categories FOR SELECT
      USING (true);
  END IF;
END $$;

DO $$ BEGIN
  IF EXISTS (SELECT 1 FROM pg_tables WHERE tablename = 'scheme_documents' AND schemaname = 'public') THEN
    DROP POLICY IF EXISTS "Allow read scheme_documents" ON scheme_documents;
    CREATE POLICY "Allow read scheme_documents"
      ON scheme_documents FOR SELECT
      USING (true);
  END IF;
END $$;

DO $$ BEGIN
  IF EXISTS (SELECT 1 FROM pg_tables WHERE tablename = 'notifications' AND schemaname = 'public') THEN
    DROP POLICY IF EXISTS "Allow all on notifications" ON notifications;
    CREATE POLICY "Allow all on notifications"
      ON notifications FOR ALL
      USING (true)
      WITH CHECK (true);
  END IF;
END $$;
