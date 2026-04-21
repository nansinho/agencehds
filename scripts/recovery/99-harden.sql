-- ============================================================
-- RECOVERY STEP 3: Post-migration hardening
-- ============================================================
-- Run AFTER all migrations in supabase/migrations/ have been
-- applied. This removes the dangerous auto-admin trigger and
-- provides a safe way to bootstrap the first admin.
-- ============================================================

BEGIN;

-- --------------------------------------------------------------
-- 1. Remove the dangerous handle_first_admin trigger
-- --------------------------------------------------------------
-- Original behaviour: any new signup would auto-become admin if
-- no admin existed. An attacker who dropped the user_roles table
-- (or deleted all admin rows) could sign up and instantly get
-- admin. We remove it entirely.
--
-- From now on, promoting someone to admin must be done explicitly
-- via SQL (see bootstrap section below).
-- --------------------------------------------------------------
DROP TRIGGER IF EXISTS on_first_user_admin ON auth.users;
DROP FUNCTION IF EXISTS public.handle_first_admin();

-- --------------------------------------------------------------
-- 2. Tighten user_roles RLS: block ALL client-side writes
-- --------------------------------------------------------------
-- Only the service_role (edge functions) or manual SQL should
-- ever insert/update/delete rows in user_roles. Even an admin
-- should not be able to escalate another user via the public API.
-- --------------------------------------------------------------
DROP POLICY IF EXISTS "Admins can manage roles" ON public.user_roles;

CREATE POLICY "Users can view their own role"
  ON public.user_roles
  FOR SELECT
  TO authenticated
  USING (user_id = auth.uid());

-- Admins keep full read access (needed by the admin UI)
-- Replace the old "Admins can view all roles" if it was dropped.
DROP POLICY IF EXISTS "Admins can view all roles" ON public.user_roles;
CREATE POLICY "Admins can view all roles"
  ON public.user_roles
  FOR SELECT
  TO authenticated
  USING (public.has_role(auth.uid(), 'admin'::public.app_role));

-- No INSERT/UPDATE/DELETE policies for the public API.
-- Only the service_role (which bypasses RLS) can modify roles.

-- --------------------------------------------------------------
-- 3. Bootstrap the first admin
-- --------------------------------------------------------------
-- After this script runs, sign up normally via the app with your
-- email, then run the block below (manually, in the SQL editor)
-- to promote yourself. Edit the email.
-- --------------------------------------------------------------

-- INSERT INTO public.user_roles (user_id, role)
-- SELECT id, 'admin'::public.app_role
-- FROM auth.users
-- WHERE email = 'nans.harua@gmail.com'
-- ON CONFLICT (user_id, role) DO NOTHING;

COMMIT;
