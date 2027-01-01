import { NextResponse } from "next/server";
import { db } from "@/lib/db/client";

export async function POST() {
  try {
    // Create enum
    await db.execute(`
      DO $$ BEGIN
        CREATE TYPE application_status AS ENUM ('pending', 'approved', 'rejected');
      EXCEPTION
        WHEN duplicate_object THEN null;
      END $$;
    `);

    // Create table
    await db.execute(`
      CREATE TABLE IF NOT EXISTS organization_applications (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
        user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        status application_status NOT NULL DEFAULT 'pending',
        created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
        reviewed_at TIMESTAMP WITH TIME ZONE,
        reviewed_by UUID REFERENCES users(id) ON DELETE SET NULL
      )
    `);

    // Create indexes
    await db.execute(`CREATE INDEX IF NOT EXISTS organization_applications_org_idx ON organization_applications(organization_id)`);
    await db.execute(`CREATE INDEX IF NOT EXISTS organization_applications_user_idx ON organization_applications(user_id)`);
    await db.execute(`CREATE INDEX IF NOT EXISTS organization_applications_status_idx ON organization_applications(status)`);

    return NextResponse.json({ success: true, message: "Migration applied successfully" });
  } catch (error) {
    console.error("[Migrate] Error:", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Migration failed" },
      { status: 500 }
    );
  }
}
