-- Remove local followersCount column - rely on GitHub API data
ALTER TABLE "users" DROP COLUMN IF EXISTS "followers_count";