-- Ensure users.language has non-null default 'English' and add unique public_slug
UPDATE "users" SET "language" = 'English' WHERE "language" IS NULL OR btrim("language") = '';
ALTER TABLE "users" ALTER COLUMN "language" SET DEFAULT 'English';
ALTER TABLE "users" ALTER COLUMN "language" SET NOT NULL;
ALTER TABLE "users" ADD COLUMN IF NOT EXISTS "public_slug" text;
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'users_public_slug_unique'
  ) THEN
    ALTER TABLE "users" ADD CONSTRAINT "users_public_slug_unique" UNIQUE ("public_slug");
  END IF;
END $$;

-- Refactor user_experience to store structured start_date, end_date, is_current, and updated_at
ALTER TABLE "user_experience" ADD COLUMN IF NOT EXISTS "start_date" date;
ALTER TABLE "user_experience" ADD COLUMN IF NOT EXISTS "end_date" date;
ALTER TABLE "user_experience" ADD COLUMN IF NOT EXISTS "is_current" boolean NOT NULL DEFAULT false;
ALTER TABLE "user_experience" ADD COLUMN IF NOT EXISTS "updated_at" timestamp with time zone NOT NULL DEFAULT now();
ALTER TABLE "user_experience" ALTER COLUMN "description" SET DEFAULT '';

UPDATE "user_experience"
SET "start_date" = COALESCE("start_date", ("created_at" AT TIME ZONE 'UTC')::date)
WHERE "start_date" IS NULL;

ALTER TABLE "user_experience" ALTER COLUMN "start_date" SET NOT NULL;
ALTER TABLE "user_experience" DROP COLUMN IF EXISTS "period";

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'user_experience_date_range_chk'
  ) THEN
    ALTER TABLE "user_experience"
      ADD CONSTRAINT "user_experience_date_range_chk"
      CHECK ("end_date" IS NULL OR "end_date" >= "start_date");
  END IF;
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'user_experience_current_end_chk'
  ) THEN
    ALTER TABLE "user_experience"
      ADD CONSTRAINT "user_experience_current_end_chk"
      CHECK (NOT "is_current" OR "end_date" IS NULL);
  END IF;
END $$;
