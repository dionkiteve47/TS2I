#!/bin/sh
# TS2I — API container startup.
#   1. wait for Postgres   2. apply migrations   3. seed ONLY a fresh DB   4. run
# Seeding is skipped when pages already exist so container restarts never clobber
# CMS edits (the seed resets section content by design).
set -e

echo "[ts2i-backend] Waiting for Postgres..."
node -e 'const { Client } = require("pg"); (async () => { for (let i = 0; i < 30; i++) { const c = new Client({ connectionString: process.env.DATABASE_URL }); try { await c.connect(); await c.end(); console.log("[ts2i-backend] Postgres is up."); process.exit(0); } catch (e) { await new Promise(r => setTimeout(r, 1000)); } } console.error("[ts2i-backend] Postgres unreachable after 30s"); process.exit(1); })();'

echo "[ts2i-backend] Applying migrations (prisma migrate deploy)..."
npx prisma migrate deploy

echo "[ts2i-backend] Checking whether the database needs seeding..."
NEED_SEED=$(node -e 'const { Client } = require("pg"); (async () => { const c = new Client({ connectionString: process.env.DATABASE_URL }); try { await c.connect(); const r = await c.query(`select count(*)::int as n from "Page"`); process.stdout.write(r.rows[0].n === 0 ? "1" : "0"); } catch (e) { process.stdout.write("0"); } finally { try { await c.end(); } catch (_) {} } })();')

if [ "$NEED_SEED" = "1" ]; then
  echo "[ts2i-backend] Fresh database — seeding trilingual content + demo projects..."
  npx ts-node --transpile-only prisma/seed.ts
else
  echo "[ts2i-backend] Existing content found — skipping seed (CMS edits preserved)."
fi

echo "[ts2i-backend] Starting API on :${PORT:-3700} ..."
exec node dist/main
