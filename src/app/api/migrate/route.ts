import { NextResponse } from "next/server";
import { db } from "@/lib/db/client";
import { sql } from "drizzle-orm";

export async function POST() {
  try {
    console.log("[Migrate] Starting migration to fix organizations table...");

    // Drop mission column if it exists (from previous migration)
    try {
      await db.execute(sql`ALTER TABLE "organizations" DROP COLUMN IF EXISTS "mission"`);
      console.log("[Migrate] ✓ Dropped mission column from organizations");
    } catch (e: any) {
      // Column might not exist, that's fine
      console.log("[Migrate] mission column check skipped or already removed");
    }

    return NextResponse.json({ success: true, message: "Migration applied successfully" });
  } catch (error) {
    console.error("[Migrate] Migration failed:", error);
    return NextResponse.json(
      { success: false, error: String(error) },
      { status: 500 }
    );
  }
}
