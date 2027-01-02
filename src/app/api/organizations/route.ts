import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { isAllowedRequestOrigin } from "@/lib/oauth";
import {
  getAllOrganizationsWithDetails,
  getOrganizationByIdOrSlug,
  upsertOrganization,
} from "@/lib/db/queries";
import {
  GitHubApiError,
  getGitHubOrgDetails,
  getGitHubOrgMembershipRole,
  getGitHubOrgRepos,
  getGitHubOrgMembers,
  updateGitHubOrgProfile,
  getUserGitHubOrgs,
} from "@/lib/github-api";
import { safeExternalUrl, safeMediaUrl } from "@/lib/utils";

const GITHUB_ORG_HANDLE_RE = /^[a-z0-9](?:[a-z0-9]|-(?=[a-z0-9])){0,38}$/;

export async function GET() {
  const currentUser = await getCurrentUser();
  if (!currentUser) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    // Get all organizations published in GitFlow (from database)
    const dbOrgs = await getAllOrganizationsWithDetails(currentUser.id);

    // For each organization, check if current user is a member on GitHub
    const filteredOrgs = await Promise.all(
      dbOrgs.map(async (org) => {
        try {
          const [membership, ghMembers, ghRepos] = await Promise.all([
            getGitHubOrgMembershipRole(currentUser.id, org.slug),
            getGitHubOrgMembers(currentUser.id, org.slug, 100),
            getGitHubOrgRepos(currentUser.id, org.slug, 100),
          ]);

          // If user has a role on GitHub, they're still a member
          if (membership && (membership.role === "admin" || membership.role === "member")) {
            return {
              ...org,
              isMember: true,
              isAdmin: membership.role === "admin",
              membersCount: ghMembers.length,
              projectsCount: ghRepos.length,
            };
          }
          // User is not a member on GitHub, but still show the org (it's published)
          return {
            ...org,
            isMember: false,
            isAdmin: false,
            membersCount: ghMembers.length,
            projectsCount: ghRepos.length,
          };
        } catch {
          // If GitHub check fails, keep the org in the list (fallback)
          return {
            ...org,
            isMember: false,
            isAdmin: false,
            membersCount: 0,
            projectsCount: 0,
          };
        }
      })
    );

    const organizations = filteredOrgs
      .filter((org): org is NonNullable<typeof org> => org !== null)
      .map((org) => ({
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
        members: org.membersCount,
        projects: org.projectsCount,
        xp: org.xp,
        isMember: org.isMember,
        isAdmin: org.isAdmin,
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
  mode?: "github_sync" | "gitflow";
  name?: string;
  slug?: string;
  description?: string;
  location?: string;
  website?: string;
  topics?: string[];
  avatar?: string;
  coverImage?: string;
  pushToGitHub?: boolean;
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

  const mode = body.mode === "github_sync" ? "github_sync" : "gitflow";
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

  if (mode === "github_sync") {
    try {
      let ghOrg = await getGitHubOrgDetails(currentUser.id, slug);
      const membership = await getGitHubOrgMembershipRole(currentUser.id, slug);

      let githubUpdated = false;
      if (body.pushToGitHub) {
        ghOrg = await updateGitHubOrgProfile(currentUser.id, slug, {
          name: rawName || ghOrg.name || slug,
          description: body.description?.trim() ?? ghOrg.description ?? "",
          location: body.location?.trim() ?? ghOrg.location ?? "",
          blog: cleanWebsite ?? ghOrg.blog ?? "",
        });
        githubUpdated = true;
      }

      const finalName = rawName || ghOrg.name || ghOrg.login;
      const finalDescription =
        body.description?.trim() ||
        ghOrg.description?.trim() ||
        `GitHub organization @${ghOrg.login} synchronized with GitFlow.`;
      const finalLocation =
        body.location?.trim() || ghOrg.location?.trim() || "Remote";
      const finalWebsite =
        cleanWebsite ?? safeExternalUrl(ghOrg.blog?.trim() || undefined);
      const finalAvatar =
        cleanAvatar ?? safeMediaUrl(ghOrg.avatar_url ?? undefined);

      const saved = await upsertOrganization({
        name: finalName,
        slug: ghOrg.login.toLowerCase(),
        description: finalDescription,
        avatar: finalAvatar,
        coverImage: cleanCover,
        location: finalLocation,
        website: finalWebsite,
        topics: cleanTopics.length > 0 ? cleanTopics : ["GitHub", "Open Source"],
        creatorUserId: currentUser.id,
        creatorRole: membership?.role === "member" ? "Member" : "Lead",
      });

      return NextResponse.json(
        {
          organization: saved,
          githubSynced: true,
          githubUpdated,
          githubUrl: ghOrg.html_url,
          githubRole: membership?.role ?? null,
        },
        { status: 201, headers: { "Cache-Control": "no-store" } },
      );
    } catch (error) {
      if (error instanceof GitHubApiError) {
        if (error.status === 404 && error.code !== "missing_scope") {
          return NextResponse.json(
            {
              error: `Organization "@${slug}" was not found on GitHub yet. Finish creating it on GitHub first, then click Verify & Sync.`,
              code: "not_on_github",
            },
            { status: 404 },
          );
        }
        return NextResponse.json(
          { error: error.message, code: error.code },
          { status: error.status },
        );
      }
      console.error("Failed to sync GitHub organization:", error);
      return NextResponse.json(
        { error: "Failed to sync organization from GitHub." },
        { status: 500 },
      );
    }
  }

  // GitFlow-only creation is disabled; organizations must be synchronized from GitHub
  return NextResponse.json(
    { error: "Organizations must be synchronized from an existing GitHub organization." },
    { status: 400 },
  );
}
