import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { isAllowedRequestOrigin } from "@/lib/oauth";
import { validateExperiencePayload } from "@/lib/profile-constants";
import {
  deleteUserExperience,
  isUuid,
  updateUserExperience,
} from "@/lib/db/queries";

const NO_STORE_HEADERS = { "Cache-Control": "no-store" };

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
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

  const { id } = await context.params;
  if (!isUuid(id)) {
    return NextResponse.json(
      { error: "Experience not found." },
      { status: 404, headers: NO_STORE_HEADERS },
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
    const experience = await updateUserExperience(id, user.id, validation.data);
    if (!experience) {
      return NextResponse.json(
        { error: "Experience not found." },
        { status: 404, headers: NO_STORE_HEADERS },
      );
    }

    return NextResponse.json(
      { success: true, experience },
      { headers: NO_STORE_HEADERS },
    );
  } catch (error) {
    console.error("[PATCH /api/profile/experiences/[id]] Error:", error);
    return NextResponse.json(
      { error: "Failed to update experience." },
      { status: 500, headers: NO_STORE_HEADERS },
    );
  }
}

export async function DELETE(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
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

  const { id } = await context.params;
  if (!isUuid(id)) {
    return NextResponse.json(
      { error: "Experience not found." },
      { status: 404, headers: NO_STORE_HEADERS },
    );
  }

  try {
    const deleted = await deleteUserExperience(id, user.id);
    if (!deleted) {
      return NextResponse.json(
        { error: "Experience not found." },
        { status: 404, headers: NO_STORE_HEADERS },
      );
    }

    return NextResponse.json(
      { success: true },
      { headers: NO_STORE_HEADERS },
    );
  } catch (error) {
    console.error("[DELETE /api/profile/experiences/[id]] Error:", error);
    return NextResponse.json(
      { error: "Failed to delete experience." },
      { status: 500, headers: NO_STORE_HEADERS },
    );
  }
}
