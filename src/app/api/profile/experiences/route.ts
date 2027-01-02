import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { isAllowedRequestOrigin } from "@/lib/oauth";
import { validateExperiencePayload } from "@/lib/profile-constants";
import { createUserExperience, getUserExperiences } from "@/lib/db/queries";

const NO_STORE_HEADERS = { "Cache-Control": "no-store" };

export async function GET() {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json(
      { error: "Not authenticated" },
      { status: 401, headers: NO_STORE_HEADERS },
    );
  }

  try {
    const experiences = await getUserExperiences(user.id);
    return NextResponse.json(
      { experiences },
      { headers: NO_STORE_HEADERS },
    );
  } catch (error) {
    console.error("[GET /api/profile/experiences] Error:", error);
    return NextResponse.json(
      { error: "Failed to load experiences." },
      { status: 500, headers: NO_STORE_HEADERS },
    );
  }
}

export async function POST(request: Request) {
  if (!isAllowedRequestOrigin(request.headers.get("origin"), request)) {
    return NextResponse.json(
      { error: "Forbidden" },
      { status: 403, headers: NO_STORE_HEADERS },
    );
  }

  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json(
      { error: "Not authenticated" },
      { status: 401, headers: NO_STORE_HEADERS },
    );
  }

  let body: Record<string, unknown>;
  try {
    const parsed = await request.json();
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      return NextResponse.json(
        { error: "Invalid JSON payload" },
        { status: 400, headers: NO_STORE_HEADERS },
      );
    }
    body = parsed as Record<string, unknown>;
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON payload" },
      { status: 400, headers: NO_STORE_HEADERS },
    );
  }

  const validation = validateExperiencePayload(body);
  if (!validation.ok) {
    return NextResponse.json(
      { error: validation.error },
      { status: 400, headers: NO_STORE_HEADERS },
    );
  }

  try {
    const experience = await createUserExperience(user.id, validation.data);
    if (!experience) {
      return NextResponse.json(
        { error: "Failed to create experience." },
        { status: 500, headers: NO_STORE_HEADERS },
      );
    }

    return NextResponse.json(
      { success: true, experience },
      { status: 201, headers: NO_STORE_HEADERS },
    );
  } catch (error) {
    console.error("[POST /api/profile/experiences] Error:", error);
    return NextResponse.json(
      { error: "Failed to save experience." },
      { status: 500, headers: NO_STORE_HEADERS },
    );
  }
}
