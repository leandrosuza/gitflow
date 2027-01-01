ALTER TABLE "organizations" ADD COLUMN "github_org_id" integer;--> statement-breakpoint
ALTER TABLE "organizations" ADD COLUMN "owner_id" uuid NOT NULL;--> statement-breakpoint
ALTER TABLE "organizations" ADD CONSTRAINT "organizations_owner_id_users_id_fk" FOREIGN KEY ("owner_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "organizations_owner_idx" ON "organizations" USING btree ("owner_id");--> statement-breakpoint
CREATE INDEX "organizations_github_idx" ON "organizations" USING btree ("github_org_id");--> statement-breakpoint
ALTER TABLE "organizations" ADD CONSTRAINT "organizations_github_org_id_unique" UNIQUE("github_org_id");