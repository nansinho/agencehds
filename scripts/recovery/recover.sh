#!/usr/bin/env bash
# ============================================================
# Recovery runner
# ============================================================
# Rebuilds the public schema from the Git migrations.
#
# Usage:
#   DATABASE_URL='postgres://postgres:PASSWORD@HOST:5432/postgres' \
#     ./scripts/recovery/recover.sh
#
# You can find the DATABASE_URL in your self-hosted Supabase
# Docker env (kong / postgres service) or build it manually.
# ============================================================
set -euo pipefail

if [[ -z "${DATABASE_URL:-}" ]]; then
  echo "ERROR: DATABASE_URL is not set."
  echo "Example: DATABASE_URL='postgres://postgres:xxx@localhost:5432/postgres'"
  exit 1
fi

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"
MIG="$ROOT/supabase/migrations"
REC="$ROOT/scripts/recovery"

echo "=============================================="
echo "  agencehds — schema recovery"
echo "=============================================="
echo "Target: $DATABASE_URL"
echo ""
read -rp "This will DROP the public schema. Type 'yes' to continue: " confirm
if [[ "$confirm" != "yes" ]]; then
  echo "Aborted."
  exit 1
fi

echo ""
echo "[1/3] Dropping and recreating public schema..."
psql "$DATABASE_URL" -v ON_ERROR_STOP=1 -f "$REC/01-drop.sql"

echo ""
echo "[2/3] Applying migrations from $MIG ..."
for f in "$MIG"/*.sql; do
  echo "  → $(basename "$f")"
  psql "$DATABASE_URL" -v ON_ERROR_STOP=1 -q -f "$f"
done

echo ""
echo "[3/3] Running hardening script..."
psql "$DATABASE_URL" -v ON_ERROR_STOP=1 -f "$REC/99-harden.sql"

echo ""
echo "=============================================="
echo "  Done."
echo "=============================================="
echo ""
echo "Next steps:"
echo "  1. Sign up via the app with your email"
echo "  2. In the SQL editor, run the bootstrap INSERT block"
echo "     at the bottom of scripts/recovery/99-harden.sql"
echo "     (uncomment and edit the email first)"
echo "  3. Log in — you should now be admin"
