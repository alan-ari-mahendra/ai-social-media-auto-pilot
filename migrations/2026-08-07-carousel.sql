-- Carousel content type (Phase 2) — additive.
--
-- Preferred path:  npx drizzle-kit push
-- Manual path:     psql "$DATABASE_URL" -f migrations/2026-08-07-carousel.sql

ALTER TABLE "drafts" ADD COLUMN IF NOT EXISTS "image_urls" text;
