import { NextResponse } from "next/server";
import { db } from "@/lib/db/client";
import { sql } from "drizzle-orm";

export async function POST() {
  try {
    console.log("[Migrate] Starting migration to create organizations tables...");

    // Create organization_role enum (skip if exists)
    try {
      await db.execute(sql`
        CREATE TYPE "organization_role" AS ENUM ('Lead', 'Core Member', 'Member')
      `);
      console.log("[Migrate] ✓ Created organization_role enum");
    } catch (e: any) {
      if (e.code === '42710') {
        console.log("[Migrate] organization_role enum already exists");
      } else {
        throw e;
      }
    }

    // Create organizations table
    await db.execute(sql`
      CREATE TABLE IF NOT EXISTS "organizations" (
        "id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        "name" text NOT NULL,
        "slug" text NOT NULL UNIQUE,
        "description" text NOT NULL,
        "mission" text NOT NULL,
        "avatar" text,
        "cover_image" text,
        "location" text,
        "website" text,
        "xp" integer NOT NULL DEFAULT 0,
        "topics" text[] NOT NULL DEFAULT '{}',
        "created_at" timestamp with time zone NOT NULL DEFAULT now()
      )
    `);
    console.log("[Migrate] ✓ Created organizations table");

    // Create organization_members table
    await db.execute(sql`
      CREATE TABLE IF NOT EXISTS "organization_members" (
        "organization_id" uuid NOT NULL REFERENCES "organizations"("id") ON DELETE CASCADE,
        "user_id" uuid NOT NULL REFERENCES "users"("id") ON DELETE CASCADE,
        "role" "organization_role" NOT NULL DEFAULT 'Member',
        "joined_at" timestamp with time zone NOT NULL DEFAULT now(),
        PRIMARY KEY ("organization_id", "user_id")
      )
    `);
    console.log("[Migrate] ✓ Created organization_members table");

    return NextResponse.json({ success: true, message: "Migration applied successfully" });
  } catch (error) {
    console.error("[Migrate] Migration failed:", error);
    return NextResponse.json(
      { success: false, error: String(error) },
      { status: 500 }
    );
  }
}
