-- BufferAI redesign — additive schema changes.
--
-- This project had no drizzle migration history (it was managed with
-- `drizzle-kit push`), so `drizzle-kit generate` emits a full CREATE TABLE
-- baseline that would fail against a database that already has data. This file
-- is the incremental equivalent: safe to run against the existing database, and
-- idempotent so re-running it is harmless.
--
-- Preferred path:  npx drizzle-kit push      (diffs the live schema for you)
-- Manual path:     psql "$DATABASE_URL" -f migrations/2026-08-05-redesign-additive.sql
--
-- Nothing here drops or rewrites existing columns.

-- Brand Profile gained a display name; nullable so existing rows need no backfill.
ALTER TABLE "brand_profiles" ADD COLUMN IF NOT EXISTS "brand_name" text;

-- Drafts gained publishing metadata. `platforms` uses the same
-- JSON-array-in-text convention as the existing `hashtags` column.
ALTER TABLE "drafts" ADD COLUMN IF NOT EXISTS "platforms" text;
ALTER TABLE "drafts" ADD COLUMN IF NOT EXISTS "scheduled_at" timestamp;
ALTER TABLE "drafts" ADD COLUMN IF NOT EXISTS "published_at" timestamp;
ALTER TABLE "drafts" ADD COLUMN IF NOT EXISTS "post_url" text;

-- Social account connections (Instagram / Facebook / TikTok).
CREATE TABLE IF NOT EXISTS "social_accounts" (
	"id" serial PRIMARY KEY NOT NULL,
	"user_id" integer NOT NULL,
	"platform" text NOT NULL,
	"status" text DEFAULT 'disconnected' NOT NULL,
	"account_handle" text,
	"account_id" text,
	"page_name" text,
	"account_type" text,
	"avatar_url" text,
	"token_expires_at" timestamp,
	"last_post_at" timestamp,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "social_accounts_user_platform" UNIQUE ("user_id", "platform")
);

DO $$
BEGIN
	IF NOT EXISTS (
		SELECT 1 FROM pg_constraint WHERE conname = 'social_accounts_user_id_users_id_fk'
	) THEN
		ALTER TABLE "social_accounts"
			ADD CONSTRAINT "social_accounts_user_id_users_id_fk"
			FOREIGN KEY ("user_id") REFERENCES "public"."users"("id");
	END IF;
END $$;
