DROP TABLE "follows" CASCADE;--> statement-breakpoint
ALTER TABLE "users" DROP COLUMN "github_public_repos";--> statement-breakpoint
ALTER TABLE "users" DROP COLUMN "github_followers";--> statement-breakpoint
ALTER TABLE "users" DROP COLUMN "github_following";