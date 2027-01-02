import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { isAllowedRequestOrigin } from "@/lib/oauth";
import { GITHUB_LIMITS } from "@/lib/constants";
import {
  PROFILE_LIMITS,
  isValidProfileLanguage,
  isValidPublicSlug,
  normalizePublicSlug,
} from "@/lib/profile-constants";
import {
  updateUserLanguage,
  updateUserPublicSlug,
  updateUserSkills,
} from "@/lib/db/queries";
import { updateUserProfileOnGitHub } from "@/lib/github-api";

const NO_STORE_HEADERS = { "Cache-Control": "no-store" };

export async function PATCH(request: Request) {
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

  const hasBio = "bio" in body;
  const hasSkills = "skills" in body;
  const hasLanguage = "language" in body;
  const hasPublicSlug = "publicSlug" in body;

  if (!hasBio && !hasSkills && !hasLanguage && !hasPublicSlug) {
    return NextResponse.json(
      { error: "No profile fields provided." },
      { status: 400, headers: NO_STORE_HEADERS },
    );
  }

  const result: {
    bio?: string | null;
    skills?: string[];
    language?: string;
    publicSlug?: string;
  } = {};

  try {
    if (hasBio) {
      if (body.bio !== null && typeof body.bio !== "string") {
        return NextResponse.json(
          { error: "Bio must be a string." },
          { status: 400, headers: NO_STORE_HEADERS },
        );
      }
      const trimmedBio = typeof body.bio === "string" ? body.bio.trim() : "";
      if (trimmedBio.length > GITHUB_LIMITS.BIO_MAX_LENGTH) {
        return NextResponse.json(
          {
            error: `Bio must be ${GITHUB_LIMITS.BIO_MAX_LENGTH} characters or less.`,
          },
          { status: 400, headers: NO_STORE_HEADERS },
        );
      }
      
      // Sync bio to GitHub only (no local storage)
      try {
        await updateUserProfileOnGitHub(user.id, { bio: trimmedBio || null });
        result.bio = trimmedBio || null;
      } catch (githubError) {
        console.error("Failed to sync bio to GitHub:", githubError);
        return NextResponse.json(
          { error: "Failed to sync bio to GitHub" },
          { status: 500, headers: NO_STORE_HEADERS },
        );
      }
    }

    if (hasSkills) {
      if (!Array.isArray(body.skills)) {
        return NextResponse.json(
          { error: "Skills must be an array of strings." },
          { status: 400, headers: NO_STORE_HEADERS },
        );
      }
      const seen = new Set<string>();
      const cleanedSkills: string[] = [];
      for (const item of body.skills) {
        if (typeof item !== "string") {
          return NextResponse.json(
            { error: "Each skill must be a string." },
            { status: 400, headers: NO_STORE_HEADERS },
          );
        }
        const trimmed = item.trim();
        if (!trimmed) continue;
        if (trimmed.length > PROFILE_LIMITS.SKILL_MAX_LENGTH) {
          return NextResponse.json(
            {
              error: `Each skill must be ${PROFILE_LIMITS.SKILL_MAX_LENGTH} characters or less.`,
            },
            { status: 400, headers: NO_STORE_HEADERS },
          );
        }
        const key = trimmed.toLowerCase();
        if (seen.has(key)) continue;
        seen.add(key);
        cleanedSkills.push(trimmed);
      }
      if (cleanedSkills.length > PROFILE_LIMITS.SKILLS_MAX_COUNT) {
        return NextResponse.json(
          {
            error: `You can add up to ${PROFILE_LIMITS.SKILLS_MAX_COUNT} skills.`,
          },
          { status: 400, headers: NO_STORE_HEADERS },
        );
      }
      const updated = await updateUserSkills(user.id, cleanedSkills);
      if (!updated) {
        return NextResponse.json(
          { error: "User not found." },
          { status: 404, headers: NO_STORE_HEADERS },
        );
      }
      result.skills = updated.skills;
    }

    if (hasLanguage) {
      if (
        typeof body.language !== "string" ||
        !isValidProfileLanguage(body.language)
      ) {
        return NextResponse.json(
          { error: "Unsupported profile language." },
          { status: 400, headers: NO_STORE_HEADERS },
        );
      }
      const updated = await updateUserLanguage(user.id, body.language);
      if (!updated) {
        return NextResponse.json(
          { error: "User not found." },
          { status: 404, headers: NO_STORE_HEADERS },
        );
      }
      result.language = updated.language;
    }

    if (hasPublicSlug) {
      if (typeof body.publicSlug !== "string") {
        return NextResponse.json(
          { error: "Public profile URL slug must be a string." },
          { status: 400, headers: NO_STORE_HEADERS },
        );
      }
      const normalized = normalizePublicSlug(body.publicSlug);
      if (!isValidPublicSlug(normalized)) {
        return NextResponse.json(
          {
            error: `Use ${PROFILE_LIMITS.PUBLIC_SLUG_MIN}–${PROFILE_LIMITS.PUBLIC_SLUG_MAX} lowercase letters, numbers, or single hyphens.`,
          },
          { status: 400, headers: NO_STORE_HEADERS },
        );
      }
      const outcome = await updateUserPublicSlug(user.id, normalized);
      if (outcome.status === "conflict") {
        return NextResponse.json(
          { error: "This profile URL is already taken." },
          { status: 409, headers: NO_STORE_HEADERS },
        );
      }
      if (outcome.status === "not_found") {
        return NextResponse.json(
          { error: "User not found." },
          { status: 404, headers: NO_STORE_HEADERS },
        );
      }
      result.publicSlug = outcome.publicSlug;
    }

    return NextResponse.json(
      { success: true, ...result },
      { headers: NO_STORE_HEADERS },
    );
  } catch (error) {
    const pgCode =
      typeof error === "object" && error !== null && "code" in error
        ? String((error as { code: unknown }).code)
        : "";
    if (pgCode === "23505") {
      return NextResponse.json(
        { error: "This profile URL is already taken." },
        { status: 409, headers: NO_STORE_HEADERS },
      );
    }
    console.error("[PATCH /api/profile] Failed to update profile:", error);
    return NextResponse.json(
      { error: "Failed to save profile changes." },
      { status: 500, headers: NO_STORE_HEADERS },
    );
  }
}
