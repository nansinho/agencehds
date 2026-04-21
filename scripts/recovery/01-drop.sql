-- ============================================================
-- RECOVERY STEP 1: Wipe compromised schema
-- ============================================================
-- Run this AFTER exporting any data you want to keep.
-- This drops the entire public schema (including the NextAuth
-- tables that were injected by the attacker) and recreates it.
--
-- Run as role: postgres (superuser)
-- ============================================================

BEGIN;

DROP SCHEMA IF EXISTS public CASCADE;
CREATE SCHEMA public;

GRANT USAGE ON SCHEMA public TO anon, authenticated, service_role;
GRANT ALL ON SCHEMA public TO postgres;

ALTER DEFAULT PRIVILEGES IN SCHEMA public
  GRANT SELECT, INSERT, UPDATE, DELETE ON TABLES
  TO anon, authenticated, service_role;

ALTER DEFAULT PRIVILEGES IN SCHEMA public
  GRANT ALL ON SEQUENCES
  TO anon, authenticated, service_role;

ALTER DEFAULT PRIVILEGES IN SCHEMA public
  GRANT EXECUTE ON FUNCTIONS
  TO anon, authenticated, service_role;

-- Also purge any orphaned auth users created by the attacker.
-- Keep only users you explicitly recognize. Edit this list.
-- CAUTION: uncomment only after verifying emails in auth.users.
--
-- DELETE FROM auth.users
-- WHERE email NOT IN (
--   'nans.harua@gmail.com'
--   -- add any other legitimate emails here
-- );

COMMIT;
