-- Phase 12: Performance indexes for App DB
-- Run in App DB SQL Editor

CREATE INDEX IF NOT EXISTS saved_schemes_user_idx 
ON saved_schemes(user_id);

CREATE INDEX IF NOT EXISTS applied_schemes_user_idx 
ON applied_schemes(user_id);

CREATE INDEX IF NOT EXISTS notifications_user_idx 
ON notifications(user_id, is_read);

CREATE INDEX IF NOT EXISTS schemes_category_idx 
ON schemes(category_id, is_active);

CREATE INDEX IF NOT EXISTS scheme_documents_scheme_idx 
ON scheme_documents(scheme_id);

CREATE INDEX IF NOT EXISTS schemes_active_idx 
ON schemes(is_active);
