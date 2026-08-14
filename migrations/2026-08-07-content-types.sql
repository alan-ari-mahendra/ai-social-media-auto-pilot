-- Content type selection (Phase 1: Single Image + Video Script) — additive.
--
-- Preferred path:  npx drizzle-kit push
-- Manual path:     psql "$DATABASE_URL" -f migrations/2026-08-07-content-types.sql
--
-- Nothing here drops or rewrites existing columns. Existing draft rows default
-- to 'single_image' so they keep rendering exactly as before.

ALTER TABLE "drafts" ADD COLUMN IF NOT EXISTS "content_type" text DEFAULT 'single_image' NOT NULL;
ALTER TABLE "drafts" ADD COLUMN IF NOT EXISTS "script" text;
