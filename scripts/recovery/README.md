# Schema Recovery — agencehds

The project's Supabase database was compromised on 2026-04-15.
The attacker dropped most of the original tables (including
`user_roles`, `profiles`, `client_access`, all auth/roles
infrastructure) and replaced them with a NextAuth-style schema.

The original schema is defined by the migrations in
`supabase/migrations/`. This folder contains scripts that wipe
the compromised schema and rebuild it from those migrations.

---

## Before you run anything

1. **Rotate credentials** (self-hosted Supabase)
   - Change the Postgres password
   - Change the `JWT_SECRET` in your `.env` / docker-compose
   - Regenerate `ANON_KEY` and `SERVICE_ROLE_KEY` (they are
     derived from `JWT_SECRET`)
   - Restart all Supabase containers so new keys take effect

2. **Export legitimate data you want to keep**
   Only these tables survived the attack and might contain data
   worth preserving (filter out rows created after 2026-04-15):

   ```sql
   SELECT * FROM public.projects      WHERE created_at < '2026-04-15';
   SELECT * FROM public.blog_posts    WHERE created_at < '2026-04-15';
   SELECT * FROM public.quote_requests WHERE created_at < '2026-04-15';
   SELECT * FROM public.invoices      WHERE created_at < '2026-04-15';
   ```

   In Supabase Studio, run each query and click **Export → CSV**.
   Save the files somewhere safe outside the repo.

3. **Verify your Git working tree is clean**
   You'll need the migration files in `supabase/migrations/`.
   ```bash
   git status
   ```

---

## Recovery — option A: one command (psql)

```bash
export DATABASE_URL='postgres://postgres:YOUR_NEW_PASSWORD@localhost:5432/postgres'
./scripts/recovery/recover.sh
```

The script:
1. Drops and recreates the `public` schema
2. Applies every migration from `supabase/migrations/` in order
3. Runs `99-harden.sql` (removes the dangerous
   `handle_first_admin` trigger, tightens `user_roles` RLS)

---

## Recovery — option B: manual (Supabase Studio SQL editor)

If you don't have `psql` set up, run these in the SQL editor in
order. Wait for each block to finish before pasting the next.

1. Paste the full contents of `scripts/recovery/01-drop.sql`
2. Paste each file in `supabase/migrations/` **one at a time**,
   in filename order (they are timestamped)
3. Paste the full contents of `scripts/recovery/99-harden.sql`

---

## After the schema is rebuilt

1. **Sign up via the app** with your real email
   (e.g. `nans.harua@gmail.com`). A row is created in
   `auth.users` and a matching profile via the
   `handle_new_user` trigger.

2. **Promote yourself to admin** by running this in the SQL
   editor (edit the email first):

   ```sql
   INSERT INTO public.user_roles (user_id, role)
   SELECT id, 'admin'::public.app_role
   FROM auth.users
   WHERE email = 'nans.harua@gmail.com'
   ON CONFLICT (user_id, role) DO NOTHING;
   ```

3. **Re-import your exported CSVs**
   In Supabase Studio, open each table and use **Insert → Import
   data from CSV**. **Review each CSV first** — the attacker had
   service_role access and may have injected payloads (e.g.
   `<script>` tags in blog post content, links in admin notes).

4. **Purge attacker accounts**
   After importing, verify `auth.users` contains only you:
   ```sql
   SELECT id, email, created_at, last_sign_in_at FROM auth.users;
   DELETE FROM auth.users WHERE email IN (
     'Cacadubled@gmail.com'
     -- and any other suspicious email you find
   );
   ```
   Also check there is no `c6805bb1-04fc-4eda-ab01-18a5b9b86a67`
   (the attacker's account). If your real user id ended in `a65`,
   that account was deleted by the attacker on 2026-04-15.

5. **Update `.env`**
   Replace the values with the new rotated keys. Make sure `.env`
   is in `.gitignore` (it now is) and **never commit it again**.

6. **Enable MFA everywhere**
   - Supabase dashboard / self-hosted admin UI
   - GitHub (`nansinho`)
   - Gmail (`nans.harua@gmail.com`)

---

## What changed from the original setup

- `handle_first_admin` trigger is **removed**. It was the main
  escalation vector: any signup became admin when `user_roles`
  had zero admins. Promotion is now done via explicit SQL.
- `user_roles` no longer has an INSERT/UPDATE/DELETE policy for
  the public API. Role changes go through the service role only.
- `.env` is `.gitignore`d and no longer tracked.

---

## If something goes wrong

If a migration fails to apply during rebuild, stop the script and
paste the error here — most failures are due to ordering or an
extension not being enabled on self-hosted Postgres
(`pgcrypto`, `uuid-ossp`). Those can usually be fixed with:

```sql
CREATE EXTENSION IF NOT EXISTS pgcrypto;
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
```
