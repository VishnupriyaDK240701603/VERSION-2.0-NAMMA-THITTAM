-- ============================================================================
-- Namma Thittam — APP DB Schema Migration
-- Run this in the App Supabase SQL Editor
-- ============================================================================

-- Shared trigger function
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;


-- -------------------------------------------------------
-- 1. scheme_categories (mirror from Govt DB)
-- -------------------------------------------------------
CREATE TABLE IF NOT EXISTS scheme_categories (
    id UUID PRIMARY KEY,
    name_en TEXT NOT NULL,
    name_ta TEXT NOT NULL,
    icon TEXT,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);


-- -------------------------------------------------------
-- 2. schemes (mirror from Govt DB)
-- -------------------------------------------------------
CREATE TABLE IF NOT EXISTS schemes (
    id UUID PRIMARY KEY,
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
    launched_by TEXT,
    department TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);


-- -------------------------------------------------------
-- 3. scheme_documents (mirror from Govt DB)
-- -------------------------------------------------------
CREATE TABLE IF NOT EXISTS scheme_documents (
    id UUID PRIMARY KEY,
    scheme_id UUID REFERENCES schemes(id) ON DELETE CASCADE,
    document_name_en TEXT NOT NULL,
    document_name_ta TEXT NOT NULL,
    is_mandatory BOOLEAN DEFAULT true,
    notes_en TEXT,
    notes_ta TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);


-- -------------------------------------------------------
-- 4. sync_log
-- -------------------------------------------------------
CREATE TABLE IF NOT EXISTS sync_log (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    sync_started_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
    sync_completed_at TIMESTAMP WITH TIME ZONE,
    status TEXT CHECK (status IN ('success', 'failed', 'partial')),
    schemes_added INTEGER DEFAULT 0,
    schemes_updated INTEGER DEFAULT 0,
    schemes_deactivated INTEGER DEFAULT 0,
    error_message TEXT
);


-- -------------------------------------------------------
-- 5. users
-- -------------------------------------------------------
CREATE TABLE IF NOT EXISTS users (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    username TEXT UNIQUE NOT NULL,
    password TEXT NOT NULL,
    profile_photo TEXT,

    -- Personal Details
    full_name TEXT,
    date_of_birth DATE,
    gender TEXT CHECK (gender IN ('male', 'female', 'transgender')),
    marital_status TEXT CHECK (marital_status IN ('single', 'married', 'widow', 'widower', 'divorced')),
    household_role TEXT CHECK (household_role IN ('head', 'member')),
    living_status TEXT CHECK (living_status IN ('single_woman', 'widow', 'divorced', 'deserted', 'trans_woman')),

    -- Location Details
    district TEXT,
    taluk TEXT,
    village_or_town TEXT,
    area_type TEXT CHECK (area_type IN ('rural', 'urban')),
    domicile_tn BOOLEAN DEFAULT false,
    years_in_tn INTEGER,

    -- Community Details
    religion TEXT,
    caste_category TEXT CHECK (caste_category IN ('general', 'obc', 'bc', 'mbc', 'sc', 'st')),
    caste TEXT,
    minority_community BOOLEAN DEFAULT false,
    differently_abled BOOLEAN DEFAULT false,
    disability_type TEXT,
    disability_percentage INTEGER,

    -- Economic Details
    annual_family_income NUMERIC,
    bpl_card_holder BOOLEAN DEFAULT false,
    ration_card_type TEXT CHECK (ration_card_type IN ('none', 'white', 'green', 'blue')),
    family_members_in_ration INTEGER,
    family_size INTEGER,
    number_of_dependents INTEGER,
    number_of_earning_members INTEGER,
    bank_account BOOLEAN DEFAULT false,
    aadhaar BOOLEAN DEFAULT false,

    -- Employment Details
    employment_status TEXT CHECK (employment_status IN ('unemployed', 'student', 'self_employed', 'private', 'govt', 'daily_wage')),
    occupation TEXT CHECK (occupation IN ('farmer', 'fisher_folk', 'weaver', 'business', 'other')),
    employment_exchange_reg BOOLEAN DEFAULT false,

    -- Education Details
    education_level TEXT,
    current_class_or_year TEXT,
    institution_type TEXT CHECK (institution_type IN ('govt', 'govt_aided', 'private')),
    stream TEXT CHECK (stream IN ('science', 'arts', 'commerce')),
    course_name TEXT,
    mark_10th NUMERIC,
    mark_12th NUMERIC,
    ug_cgpa NUMERIC,
    vocational_training BOOLEAN DEFAULT false,

    -- Asset Details
    own_house BOOLEAN DEFAULT false,
    house_type TEXT CHECK (house_type IN ('pucca', 'semi_pucca', 'kutcha')),
    own_land BOOLEAN DEFAULT false,
    land_size NUMERIC,
    land_type TEXT CHECK (land_type IN ('wetland', 'dryland')),
    electricity_connection BOOLEAN DEFAULT false,
    electricity_consumption NUMERIC,
    own_vehicle BOOLEAN DEFAULT false,
    vehicle_type TEXT,
    four_wheeler BOOLEAN DEFAULT false,
    commercial_vehicle BOOLEAN DEFAULT false,
    toilet_at_home BOOLEAN DEFAULT false,
    drinking_water_source TEXT CHECK (drinking_water_source IN ('tap', 'well', 'other')),

    -- Special Categories
    shg_member BOOLEAN DEFAULT false,
    ex_serviceman BOOLEAN DEFAULT false,
    pregnant_or_lactating BOOLEAN DEFAULT false,
    months_pregnant INTEGER,
    chronic_illness TEXT CHECK (chronic_illness IN ('diabetes', 'tb', 'cancer', 'none')),
    health_insurance BOOLEAN DEFAULT false,
    bonded_labour BOOLEAN DEFAULT false,

    -- Children Details
    number_of_children INTEGER DEFAULT 0,
    girl_child BOOLEAN DEFAULT false,
    children_ages JSONB,

    -- Agriculture Details
    farming_type TEXT CHECK (farming_type IN ('crop', 'horticulture', 'animal_husbandry', 'fishery', 'mixed')),
    kisan_credit_card BOOLEAN DEFAULT false,
    irrigation_facility BOOLEAN DEFAULT false,

    -- Family Background
    govt_employee_in_family BOOLEAN DEFAULT false,
    pensioner_in_family BOOLEAN DEFAULT false,
    income_taxpayer_in_family BOOLEAN DEFAULT false,
    receiving_benefit BOOLEAN DEFAULT false,
    caste_certificate BOOLEAN DEFAULT false,
    epfo_esic_nps BOOLEAN DEFAULT false,
    farmer_registry BOOLEAN DEFAULT false,
    business_registration BOOLEAN DEFAULT false,

    -- Meta
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
    last_active_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

CREATE UNIQUE INDEX IF NOT EXISTS users_username_idx ON users (LOWER(username));

CREATE TRIGGER users_updated_at
    BEFORE UPDATE ON users
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at();


-- -------------------------------------------------------
-- 6. saved_schemes
-- -------------------------------------------------------
CREATE TABLE IF NOT EXISTS saved_schemes (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    scheme_id UUID REFERENCES schemes(id) ON DELETE CASCADE,
    saved_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
    UNIQUE(user_id, scheme_id)
);


-- -------------------------------------------------------
-- 7. applied_schemes
-- -------------------------------------------------------
CREATE TABLE IF NOT EXISTS applied_schemes (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    scheme_id UUID REFERENCES schemes(id) ON DELETE CASCADE,
    status TEXT CHECK (status IN ('applied', 'pending', 'approved', 'rejected')) DEFAULT 'applied',
    applied_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
    UNIQUE(user_id, scheme_id)
);

CREATE TRIGGER applied_schemes_updated_at
    BEFORE UPDATE ON applied_schemes
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at();


-- -------------------------------------------------------
-- 8. scheme_notes
-- -------------------------------------------------------
CREATE TABLE IF NOT EXISTS scheme_notes (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    scheme_id UUID REFERENCES schemes(id) ON DELETE CASCADE,
    note_content TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
    UNIQUE(user_id, scheme_id)
);

CREATE TRIGGER scheme_notes_updated_at
    BEFORE UPDATE ON scheme_notes
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at();


-- -------------------------------------------------------
-- 9. notifications
-- -------------------------------------------------------
CREATE TABLE IF NOT EXISTS notifications (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    scheme_id UUID REFERENCES schemes(id) ON DELETE SET NULL,
    type TEXT CHECK (type IN ('new_scheme', 'eligibility_change', 'deadline_alert', 'status_update')),
    title_en TEXT NOT NULL,
    title_ta TEXT NOT NULL,
    message_en TEXT NOT NULL,
    message_ta TEXT NOT NULL,
    is_read BOOLEAN DEFAULT false,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);


-- -------------------------------------------------------
-- 10. nearby_help_centers
-- -------------------------------------------------------
CREATE TABLE IF NOT EXISTS nearby_help_centers (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    name_en TEXT NOT NULL,
    name_ta TEXT NOT NULL,
    center_type TEXT CHECK (center_type IN ('csc', 'taluk_office', 'district_office', 'other')),
    district TEXT NOT NULL,
    taluk TEXT,
    village_or_town TEXT,
    address_en TEXT,
    address_ta TEXT,
    latitude NUMERIC NOT NULL,
    longitude NUMERIC NOT NULL,
    phone_number TEXT,
    working_hours TEXT,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

CREATE TRIGGER nearby_help_centers_updated_at
    BEFORE UPDATE ON nearby_help_centers
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at();


-- ============================================================================
-- ✅ App DB schema setup complete
-- ============================================================================
