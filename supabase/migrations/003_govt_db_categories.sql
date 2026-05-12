-- ============================================================================
-- Namma Thittam — GOVT DB — Insert Categories
-- Run this in the GOVT Supabase SQL Editor FIRST
-- ============================================================================

INSERT INTO scheme_categories
(name_en, name_ta, icon, is_active) VALUES
('Agriculture', 'விவசாயம்', 'agriculture', true),
('Health', 'சுகாதாரம்', 'health', true),
('Education', 'கல்வி', 'education', true),
('Women Welfare', 'பெண்கள் நலன்', 'women', true),
('Social Welfare', 'சமூக நலன்', 'social', true),
('Housing', 'வீட்டுவசதி', 'housing', true),
('Employment', 'வேலைவாய்ப்பு', 'employment', true),
('Differently Abled', 'மாற்றுத்திறனாளி', 'differently_abled', true)
ON CONFLICT DO NOTHING;
