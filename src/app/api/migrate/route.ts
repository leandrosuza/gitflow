import { NextResponse } from "next/server";
import { db } from "@/lib/db/client";
import { readFileSync } from "fs";
import { join } from "path";

export async function POST() {
  try {
    const migrationPath = join(process.cwd(), "drizzle", "0006_apply_applications.sql");
    const migrationSQL = readFileSync(migrationPath, "utf-8");

    // Split by semicolon and execute each statement
    const statements = migrationSQL
      .split(";")
      .map(s => s.trim())
      .filter(s => s.length > 0);

    for (const statement of statements) {
      await db.execute(statement);
    }

    return NextResponse.json({ success: true, message: "Migration applied successfully" });
  } catch (error) {
    console.error("[Migrate] Error:", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Migration failed" },
      { status: 500 }
    );
  }
}
