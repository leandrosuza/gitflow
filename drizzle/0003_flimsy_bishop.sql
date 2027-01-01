ALTER TABLE "connections" DISABLE ROW LEVEL SECURITY;--> statement-breakpoint
DROP TABLE "connections" CASCADE;--> statement-breakpoint
ALTER TABLE "projects" ADD COLUMN "github_repo_id" integer;--> statement-breakpoint
CREATE INDEX "projects_owner_idx" ON "projects" USING btree ("owner_id");--> statement-breakpoint
CREATE INDEX "projects_github_repo_idx" ON "projects" USING btree ("github_repo_id");--> statement-breakpoint
ALTER TABLE "users" DROP COLUMN "connections_count";--> statement-breakpoint
ALTER TABLE "projects" ADD CONSTRAINT "projects_github_repo_id_unique" UNIQUE("github_repo_id");--> statement-breakpoint
DROP TYPE "public"."connection_status";