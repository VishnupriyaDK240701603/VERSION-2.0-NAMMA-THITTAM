-- ============================================================================
-- Namma Thittam — GOVT DB — Cron Jobs Setup
-- Run this in the GOVT Supabase SQL Editor
-- Requires pg_cron and pg_net extensions (enabled by default on Supabase)
-- ============================================================================

-- Enable extensions if not already enabled
CREATE EXTENSION IF NOT EXISTS pg_cron;
CREATE EXTENSION IF NOT EXISTS pg_net;

-- -------------------------------------------------------
-- 1. Nightly Sync — Runs at 00:00 IST (18:30 UTC)
-- -------------------------------------------------------
SELECT cron.schedule(
  'nightly-sync',
  '30 18 * * *',
  $$
  SELECT net.http_post(
    url := 'YOUR_NIGHTLY_SYNC_EDGE_FUNCTION_URL',
    headers := '{"Authorization": "Bearer YOUR_APP_SERVICE_ROLE_KEY", "Content-Type": "application/json"}'::jsonb,
    body := '{}'::jsonb
  )
  $$
);

-- -------------------------------------------------------
-- 2. Cleanup Old Logs — Every Sunday at 00:00 UTC
-- -------------------------------------------------------
SELECT cron.schedule(
  'cleanup-old-logs',
  '0 0 * * 0',
  $$SELECT delete_old_change_logs()$$
);

-- -------------------------------------------------------
-- Verify scheduled jobs
-- -------------------------------------------------------
-- SELECT * FROM cron.job;

-- -------------------------------------------------------
-- To unschedule:
-- SELECT cron.unschedule('nightly-sync');
-- SELECT cron.unschedule('cleanup-old-logs');
-- -------------------------------------------------------

-- ============================================================================
-- IMPORTANT: Replace the placeholders above:
--   YOUR_NIGHTLY_SYNC_EDGE_FUNCTION_URL →
--     https://<project-ref>.supabase.co/functions/v1/nightly-sync
--   YOUR_APP_SERVICE_ROLE_KEY →
--     The service_role key from the APP DB Supabase project
-- ============================================================================
