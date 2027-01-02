import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { isAllowedRequestOrigin } from "@/lib/oauth";
import {
  getAllOrganizationsWithDetails,
  getOrganizationByIdOrSlug,
  upsertOrganization,
  deleteOrganization,
} from "@/lib/db/queries";
import { safeExternalUrl, safeMediaUrl } from "@/lib/utils";

const GITHUB_ORG_HANDLE_RE = /^[a-z0-9](?:[a-z0-9]|-(?=[a-z0-9])){0,38}$/;

export async function GET() {
  const currentUser = await getCurrentUser();
  if (!currentUser) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const dbOrgs = await getAllOrganizationsWithDetails(currentUser.id);

    const organizations = dbOrgs.map((org) => ({
      id: org.id,
      name: org.name,
      slug: org.slug,
      description: org.description,
      avatar: org.avatar ?? "",
      coverImage: org.coverImage ?? "",
      location: org.location ?? "Remote",
      website: org.website ?? undefined,
      createdAt: org.createdAt.toLocaleDateString("en-US", {
        month: "long",
        year: "numeric",
      }),
      members: org.membersCount || 0,
      projects: org.projectsCount || 0,
      xp: org.xp,
      isMember: true,
      isAdmin: org.creatorUserId === currentUser.id,
      topics: org.topics,
      source: "db" as const,
    }));

    return NextResponse.json(
      { organizations },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (error) {
    console.error("Failed to list organizations:", error);
    return NextResponse.json(
      { error: "Failed to load organizations" },
      { status: 500 },
    );
  }
}

interface CreateOrgPayload {
  mode?: "gitflow";
  name?: string;
  slug?: string;
  description?: string;
  location?: string;
  website?: string;
  topics?: string[];
  avatar?: string;
  coverImage?: string;
}

export async function POST(request: NextRequest) {
  if (!isAllowedRequestOrigin(request.headers.get("origin"), request)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const currentUser = await getCurrentUser();
  if (!currentUser) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let body: CreateOrgPayload;
  try {
    body = (await request.json()) as CreateOrgPayload;
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload" }, { status: 400 });
  }

  const mode = body.mode === "gitflow" ? "gitflow" : "gitflow";
  const slug = (body.slug ?? "").trim().toLowerCase();
  const rawName = (body.name ?? "").trim();

  if (!slug || !GITHUB_ORG_HANDLE_RE.test(slug)) {
    return NextResponse.json(
      {
        error:
          "Use a valid organization handle (1-39 lowercase letters, numbers, or single hyphens).",
      },
      { status: 400 },
    );
  }

  const cleanWebsite = safeExternalUrl(body.website?.trim());
  if (body.website?.trim() && !cleanWebsite) {
    return NextResponse.json(
      { error: "Website must be a valid http:// or https:// URL." },
      { status: 400 },
    );
  }

  const cleanAvatar = safeMediaUrl(body.avatar?.trim());
  if (body.avatar?.trim() && !cleanAvatar) {
    return NextResponse.json(
      { error: "Avatar must be a valid http:// or https:// image URL." },
      { status: 400 },
    );
  }

  const cleanCover = safeMediaUrl(body.coverImage?.trim());
  if (body.coverImage?.trim() && !cleanCover) {
    return NextResponse.json(
      { error: "Cover banner must be a valid http:// or https:// image URL." },
      { status: 400 },
    );
  }

  const cleanTopics = Array.isArray(body.topics)
    ? body.topics
        .filter((t): t is string => typeof t === "string")
        .map((t) => t.trim())
        .filter(Boolean)
        .slice(0, 8)
    : [];

  // GitFlow-only creation
  if (mode === "gitflow") {
    try {
      const finalName = rawName || slug;
      const finalDescription = body.description?.trim() || `Organização @${slug} no GitFlow.`;
      const finalLocation = body.location?.trim() || "Remote";
      const finalWebsite = cleanWebsite;
      const finalAvatar = cleanAvatar;
      const finalCover = cleanCover;

      const saved = await upsertOrganization({
        name: finalName,
        slug: slug.toLowerCase(),
        description: finalDescription,
        avatar: finalAvatar,
        coverImage: finalCover,
        location: finalLocation,
        website: finalWebsite,
        topics: cleanTopics.length > 0 ? cleanTopics : ["GitFlow"],
        creatorUserId: currentUser.id,
        creatorRole: "Lead",
      });

      return NextResponse.json(
        {
          organization: saved,
          gitFlowOnly: true,
        },
        { status: 201, headers: { "Cache-Control": "no-store" } },
      );
    } catch (error) {
      console.error("Failed to create GitFlow organization:", error);
      return NextResponse.json(
        { error: "Failed to create organization." },
        { status: 500 },
      );
    }
  }

  return NextResponse.json(
    { error: "Invalid mode" },
    { status: 400 },
  );
}
