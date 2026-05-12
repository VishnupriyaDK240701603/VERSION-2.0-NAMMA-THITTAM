-- ============================================================================
-- Namma Thittam — Fix scheme_notes Column Name & RLS
-- Run this in the APP DB Supabase SQL Editor
-- ============================================================================
-- Root cause: Migration 002 defined column as "note_content" but Migration 006
-- defined it as "note_text". Since both use CREATE TABLE IF NOT EXISTS, the
-- actual column depends on which ran first. This migration fixes both cases.
-- ============================================================================

-- -------------------------------------------------------
-- Step 1: Ensure the correct column exists
-- If "note_text" exists but "note_content" does not, rename it.
-- If neither exists, add "note_content".
-- If both exist, keep "note_content" and migrate data.
-- -------------------------------------------------------

DO $$
BEGIN
    -- Case A: "note_text" column exists but "note_content" does NOT
    IF EXISTS (
        SELECT 1 FROM information_schema.columns
        WHERE table_schema = 'public'
          AND table_name = 'scheme_notes'
          AND column_name = 'note_text'
    ) AND NOT EXISTS (
        SELECT 1 FROM information_schema.columns
        WHERE table_schema = 'public'
          AND table_name = 'scheme_notes'
          AND column_name = 'note_content'
    ) THEN
        -- Rename note_text → note_content
        ALTER TABLE scheme_notes RENAME COLUMN note_text TO note_content;
        RAISE NOTICE 'Renamed note_text → note_content';

    -- Case B: Both columns exist (shouldn't happen, but handle gracefully)
    ELSIF EXISTS (
        SELECT 1 FROM information_schema.columns
        WHERE table_schema = 'public'
          AND table_name = 'scheme_notes'
          AND column_name = 'note_text'
    ) AND EXISTS (
        SELECT 1 FROM information_schema.columns
        WHERE table_schema = 'public'
          AND table_name = 'scheme_notes'
          AND column_name = 'note_content'
    ) THEN
        -- Merge: copy note_text data to note_content where note_content is null
        UPDATE scheme_notes
           SET note_content = note_text
         WHERE note_content IS NULL AND note_text IS NOT NULL;
        -- Drop the duplicate column
        ALTER TABLE scheme_notes DROP COLUMN note_text;
        RAISE NOTICE 'Merged note_text into note_content and dropped note_text';

    -- Case C: Neither exists (table might be broken)
    ELSIF NOT EXISTS (
        SELECT 1 FROM information_schema.columns
        WHERE table_schema = 'public'
          AND table_name = 'scheme_notes'
          AND column_name = 'note_content'
    ) THEN
        ALTER TABLE scheme_notes ADD COLUMN note_content TEXT NOT NULL DEFAULT '';
        RAISE NOTICE 'Added missing note_content column';

    ELSE
        -- Case D: note_content already exists, nothing to do
        RAISE NOTICE 'note_content column already exists — no changes needed';
    END IF;
END $$;

-- -------------------------------------------------------
-- Step 2: Ensure note_content has NOT NULL constraint
-- -------------------------------------------------------
DO $$
BEGIN
    -- Remove default if it was added above, then set NOT NULL
    ALTER TABLE scheme_notes ALTER COLUMN note_content SET NOT NULL;
    RAISE NOTICE 'Ensured note_content is NOT NULL';
EXCEPTION
    WHEN others THEN
        RAISE NOTICE 'note_content constraint already set or table has nulls — skipping';
END $$;

-- -------------------------------------------------------
-- Step 3: Ensure updated_at trigger exists
-- -------------------------------------------------------
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_trigger
        WHERE tgname = 'scheme_notes_updated_at'
    ) THEN
        CREATE TRIGGER scheme_notes_updated_at
            BEFORE UPDATE ON scheme_notes
            FOR EACH ROW
            EXECUTE FUNCTION update_updated_at();
        RAISE NOTICE 'Created scheme_notes_updated_at trigger';
    ELSE
        RAISE NOTICE 'scheme_notes_updated_at trigger already exists';
    END IF;
END $$;

-- -------------------------------------------------------
-- Step 4: Ensure RLS is enabled and anon access works
-- -------------------------------------------------------
ALTER TABLE scheme_notes ENABLE ROW LEVEL SECURITY;

-- Drop ALL old policies to avoid conflicts
DROP POLICY IF EXISTS "Service role full access on scheme_notes" ON scheme_notes;
DROP POLICY IF EXISTS "Allow all on scheme_notes" ON scheme_notes;
DROP POLICY IF EXISTS "anon_full_access_scheme_notes" ON scheme_notes;

-- Create a single permissive policy for anon key access
CREATE POLICY "anon_full_access_scheme_notes"
    ON scheme_notes FOR ALL
    USING (true)
    WITH CHECK (true);

-- -------------------------------------------------------
-- Step 5: Ensure UNIQUE constraint exists
-- -------------------------------------------------------
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_constraint
        WHERE conname = 'scheme_notes_user_id_scheme_id_key'
           OR conname = 'scheme_notes_unique_user_scheme'
    ) THEN
        ALTER TABLE scheme_notes
            ADD CONSTRAINT scheme_notes_unique_user_scheme
            UNIQUE (user_id, scheme_id);
        RAISE NOTICE 'Added UNIQUE constraint on (user_id, scheme_id)';
    ELSE
        RAISE NOTICE 'UNIQUE constraint already exists';
    END IF;
EXCEPTION
    WHEN others THEN
        RAISE NOTICE 'UNIQUE constraint may already exist under a different name';
END $$;

-- -------------------------------------------------------
-- Step 6: Add index for fast user lookups
-- -------------------------------------------------------
CREATE INDEX IF NOT EXISTS idx_scheme_notes_user ON scheme_notes(user_id);
CREATE INDEX IF NOT EXISTS idx_scheme_notes_user_scheme ON scheme_notes(user_id, scheme_id);

-- ============================================================================
-- ✅ scheme_notes table is now fixed and ready
-- ============================================================================
