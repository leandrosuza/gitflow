import { NextResponse } from "next/server";
import { db } from "@/lib/db/client";

export async function POST() {
  try {
    // Apply the new index migration
    await db.execute(`
      CREATE INDEX IF NOT EXISTS organization_applications_org_status_idx
      ON organization_applications (organization_id, status);
    `);

    return NextResponse.json({ success: true, message: "Index migration applied successfully" });
  } catch (error) {
    console.error("Migration error:", error);
    return NextResponse.json(
      { success: false, error: "Migration failed" },
      { status: 500 }
    );
  }
}
