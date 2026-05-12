-- ============================================================================
-- Namma Thittam — GOVT DB Schema Migration
-- Run this in the Govt Supabase SQL Editor
-- ============================================================================

-- -------------------------------------------------------
-- 1. scheme_categories
-- -------------------------------------------------------
CREATE TABLE IF NOT EXISTS scheme_categories (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    name_en TEXT NOT NULL,
    name_ta TEXT NOT NULL,
    icon TEXT,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Auto-update updated_at trigger function (shared)
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER scheme_categories_updated_at
    BEFORE UPDATE ON scheme_categories
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at();


-- -------------------------------------------------------
-- 2. schemes
-- -------------------------------------------------------
CREATE TABLE IF NOT EXISTS schemes (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    category_id UUID REFERENCES scheme_categories(id),
    name_en TEXT NOT NULL,
    name_ta TEXT NOT NULL,
    description_en TEXT,
    description_ta TEXT,
    benefits_en TEXT,
    benefits_ta TEXT,
    eligibility_rules JSONB NOT NULL,
    apply_url TEXT,
    helpline_number TEXT,
    deadline DATE,
    is_active BOOLEAN DEFAULT true,
    launched_by TEXT CHECK (launched_by IN ('central', 'state')),
    department TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

CREATE TRIGGER schemes_updated_at
    BEFORE UPDATE ON schemes
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at();


-- -------------------------------------------------------
-- 3. scheme_documents
-- -------------------------------------------------------
CREATE TABLE IF NOT EXISTS scheme_documents (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    scheme_id UUID REFERENCES schemes(id) ON DELETE CASCADE,
    document_name_en TEXT NOT NULL,
    document_name_ta TEXT NOT NULL,
    is_mandatory BOOLEAN DEFAULT true,
    notes_en TEXT,
    notes_ta TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

CREATE TRIGGER scheme_documents_updated_at
    BEFORE UPDATE ON scheme_documents
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at();


-- -------------------------------------------------------
-- 4. scheme_changes_log
-- -------------------------------------------------------
CREATE TABLE IF NOT EXISTS scheme_changes_log (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    scheme_id UUID REFERENCES schemes(id) ON DELETE CASCADE,
    change_type TEXT CHECK (change_type IN ('created', 'updated', 'deactivated')),
    changed_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Auto-log scheme changes
CREATE OR REPLACE FUNCTION log_scheme_change()
RETURNS TRIGGER AS $$
BEGIN
    IF TG_OP = 'INSERT' THEN
        INSERT INTO scheme_changes_log (scheme_id, change_type)
        VALUES (NEW.id, 'created');
    ELSIF TG_OP = 'UPDATE' THEN
        INSERT INTO scheme_changes_log (scheme_id, change_type)
        VALUES (NEW.id, 'updated');
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER schemes_change_log
    AFTER INSERT OR UPDATE ON schemes
    FOR EACH ROW
    EXECUTE FUNCTION log_scheme_change();

-- Cleanup function for old logs (call via pg_cron or manual)
CREATE OR REPLACE FUNCTION delete_old_change_logs()
RETURNS void AS $$
BEGIN
    DELETE FROM scheme_changes_log
    WHERE changed_at < now() - INTERVAL '30 days';
END;
$$ LANGUAGE plpgsql;


-- ============================================================================
-- ✅ Govt DB schema setup complete
-- ============================================================================
