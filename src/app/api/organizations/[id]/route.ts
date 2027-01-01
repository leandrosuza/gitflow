import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { isAllowedRequestOrigin } from "@/lib/oauth";
import {
  getTeamByIdOrSlug,
  getTeamMembers,
  setTeamMembership,
  setTeamMemberRole,
  upsertTeamOrganization,
} from "@/lib/db/queries";
import {
  GitHubApiError,
  getGitHubOrgDetails,
  getGitHubOrgMembers,
  getGitHubOrgMembershipRole,
  getGitHubOrgRepos,
  updateGitHubOrgProfile,
} from "@/lib/github-api";
import { safeExternalUrl } from "@/lib/utils";

const LANGUAGE_COLORS: Record<string, string> = {
  TypeScript: "#3178c6",
  JavaScript: "#f1e05a",
  Python: "#3572a5",
  Go: "#00add8",
  Rust: "#dea584",
  Java: "#b07219",
  CSS: "#563d7c",
  HTML: "#e34c26",
};

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const currentUser = await getCurrentUser();
  if (!currentUser) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  const decodedId = decodeURIComponent(id).trim();
  const dbTeam = await getTeamByIdOrSlug(decodedId);

  if (!dbTeam) {
    return NextResponse.json(
      { error: "Organization not found" },
      { status: 404 },
    );
  }

  const dbMembers = await getTeamMembers(dbTeam.id);
  const currentMembership = dbMembers.find((m) => m.id === currentUser.id);

  // Best-effort live GitHub org enrichment if the slug exists on GitHub
  let githubSynced = false;
  let githubUrl: string | null = null;
  let githubRepos: Array<{
    id: string;
    name: string;
    description: string;
    language: string;
    languageColor: string;
    stars: number;
    forks: number;
    issues: number;
    pullRequests: number;
    owner?: string;
  }> = [];
  let githubMembersCount = dbMembers.length;
  let ghMembership: { role: string } | null = null;

  try {
    const [ghOrg, membership, ghRepos, ghMembers] = await Promise.all([
      getGitHubOrgDetails(currentUser.id, dbTeam.slug),
      getGitHubOrgMembershipRole(currentUser.id, dbTeam.slug),
      getGitHubOrgRepos(currentUser.id, dbTeam.slug, 12),
      getGitHubOrgMembers(currentUser.id, dbTeam.slug, 20),
    ]);

    ghMembership = membership;
    githubSynced = Boolean(ghOrg);
    githubUrl = ghOrg.html_url;
    if (ghMembers.length > githubMembersCount) {
      githubMembersCount = ghMembers.length;
    }

    githubRepos = ghRepos.map((repo) => {
      const lang = repo.language || "Other";
      return {
        id: repo.full_name,
        name: repo.name,
        description: repo.description || "GitHub repository",
        language: lang,
        languageColor: LANGUAGE_COLORS[lang] || "#8b949e",
        stars: repo.stargazers_count,
        forks: repo.forks_count,
        issues: repo.open_issues_count,
        pullRequests: 0,
        owner: dbTeam.slug,
      };
    });

    if (ghMembership?.role === "admin" && !currentMembership) {
      githubSynced = true;
    }
  } catch {
    // Organization may exist only in GitFlow DB
  }

  const organization = {
    id: dbTeam.id,
    name: dbTeam.name,
    slug: dbTeam.slug,
    description: dbTeam.description,
    mission: dbTeam.mission,
    avatar: dbTeam.avatar ?? "",
    coverImage: dbTeam.coverImage ?? "",
    location: dbTeam.location ?? "Remote",
    website: dbTeam.website ?? undefined,
    createdAt: dbTeam.createdAt.toLocaleDateString("en-US", {
      month: "long",
      year: "numeric",
    }),
    members: Math.max(dbMembers.length, githubMembersCount),
    projects: githubRepos.length,
    xp: dbTeam.xp,
    isMember: Boolean(currentMembership),
    isAdmin: currentMembership?.role === "Lead",
    isGithubAdmin: ghMembership?.role === "admin" || ghMembership?.role === "owner",
    topics: dbTeam.topics,
    teamMembers: dbMembers.map((m) => ({
      id: m.id,
      name: m.name,
      username: m.username,
      avatar: m.avatar ?? "",
      role: m.role,
      joinedAt: m.joinedAt.toLocaleDateString("en-US", {
        month: "short",
        year: "numeric",
      }),
    })),
    teamProjects: githubRepos,
    activities: [],
    githubSynced,
    githubUrl,
  };

  // If user is admin/owner on GitHub, ensure they have Lead role in DB
  if (ghMembership?.role === "admin" || ghMembership?.role === "owner") {
    if (!currentMembership) {
      try {
        await setTeamMembership(dbTeam.id, currentUser.id, true);
        // After adding, update role to Lead
        await setTeamMemberRole(dbTeam.id, currentUser.id, "Lead");
        // Refresh members list after adding
        const refreshedMembers = await getTeamMembers(dbTeam.id);
        organization.teamMembers = refreshedMembers.map((m) => ({
          id: m.id,
          name: m.name,
          username: m.username,
          avatar: m.avatar ?? "",
          role: m.role,
          joinedAt: m.joinedAt.toLocaleDateString("en-US", {
            month: "short",
            year: "numeric",
          }),
        }));
        organization.isMember = true;
        organization.isAdmin = true;
        organization.members = Math.max(refreshedMembers.length, githubMembersCount);
      } catch {
        // Silently fail if auto-add fails
      }
    } else if (currentMembership.role !== "Lead") {
      try {
        await setTeamMemberRole(dbTeam.id, currentUser.id, "Lead");
        // Refresh members list after updating role
        const refreshedMembers = await getTeamMembers(dbTeam.id);
        organization.teamMembers = refreshedMembers.map((m) => ({
          id: m.id,
          name: m.name,
          username: m.username,
          avatar: m.avatar ?? "",
          role: m.role,
          joinedAt: m.joinedAt.toLocaleDateString("en-US", {
            month: "short",
            year: "numeric",
          }),
        }));
        organization.isAdmin = true;
      } catch {
        // Silently fail if role update fails
      }
    }
  }

  return NextResponse.json(
    { organization },
    { headers: { "Cache-Control": "no-store" } },
  );
}

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  if (!isAllowedRequestOrigin(request.headers.get("origin"))) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const currentUser = await getCurrentUser();
  if (!currentUser) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  const dbTeam = await getTeamByIdOrSlug(decodeURIComponent(id).trim());
  if (!dbTeam) {
    return NextResponse.json(
      { error: "Organization not found" },
      { status: 404 },
    );
  }

  const body = (await request.json().catch(() => ({}))) as {
    action?: "join" | "leave" | "sync_github";
  };

  if (body.action === "sync_github") {
    try {
      const ghOrg = await getGitHubOrgDetails(currentUser.id, dbTeam.slug);
      const membership = await getGitHubOrgMembershipRole(
        currentUser.id,
        dbTeam.slug,
      );
      const updated = await upsertTeamOrganization({
        name: ghOrg.name || dbTeam.name,
        slug: dbTeam.slug,
        description: ghOrg.description?.trim() || dbTeam.description,
        mission: dbTeam.mission,
        avatar: ghOrg.avatar_url ?? dbTeam.avatar,
        coverImage: dbTeam.coverImage,
        location: ghOrg.location?.trim() || dbTeam.location,
        website: safeExternalUrl(ghOrg.blog?.trim() || undefined) ?? dbTeam.website,
        topics: dbTeam.topics,
        creatorUserId: currentUser.id,
        creatorRole: membership?.role === "member" ? "Member" : "Lead",
      });
      return NextResponse.json(
        { organization: updated, githubSynced: true },
        { headers: { "Cache-Control": "no-store" } },
      );
    } catch (error) {
      if (error instanceof GitHubApiError) {
        return NextResponse.json(
          { error: error.message, code: error.code },
          { status: error.status },
        );
      }
      return NextResponse.json(
        { error: "Failed to synchronize with GitHub" },
        { status: 500 },
      );
    }
  }

  const members = await getTeamMembers(dbTeam.id);
  const currentMembership = members.find((m) => m.id === currentUser.id);
  const currentlyMember = Boolean(currentMembership);

  // Check if user is admin/owner on GitHub before allowing leave
  if (body.action === "leave" && currentlyMember) {
    try {
      const githubMembership = await getGitHubOrgMembershipRole(
        currentUser.id,
        dbTeam.slug,
      );
      if (githubMembership?.role === "admin" || githubMembership?.role === "owner") {
        return NextResponse.json(
          { error: "Organization owners and admins cannot leave through GitFlow. Please manage membership on GitHub." },
          { status: 403 },
        );
      }
    } catch {
      // If GitHub check fails, allow leave (org may not be synced)
    }
  }

  const shouldJoin =
    body.action === "join"
      ? true
      : body.action === "leave"
        ? false
        : !currentlyMember;

  const result = await setTeamMembership(dbTeam.id, currentUser.id, shouldJoin);
  return NextResponse.json(result, {
    headers: { "Cache-Control": "no-store" },
  });
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  if (!isAllowedRequestOrigin(request.headers.get("origin"))) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const currentUser = await getCurrentUser();
  if (!currentUser) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  const dbTeam = await getTeamByIdOrSlug(decodeURIComponent(id).trim());
  if (!dbTeam) {
    return NextResponse.json(
      { error: "Organization not found" },
      { status: 404 },
    );
  }

  const members = await getTeamMembers(dbTeam.id);
  const currentMembership = members.find((m) => m.id === currentUser.id);
  if (currentMembership?.role !== "Lead") {
    return NextResponse.json(
      { error: "Only organization leads can update organization settings." },
      { status: 403 },
    );
  }

  const body = (await request.json().catch(() => ({}))) as {
    name?: string;
    description?: string;
    location?: string;
    website?: string;
    pushToGitHub?: boolean;
  };

  const cleanWebsite = safeExternalUrl(body.website?.trim());
  if (body.website?.trim() && !cleanWebsite) {
    return NextResponse.json(
      { error: "Website must be a valid http:// or https:// URL." },
      { status: 400 },
    );
  }

  try {
    if (body.pushToGitHub) {
      await updateGitHubOrgProfile(currentUser.id, dbTeam.slug, {
        name: body.name?.trim() || dbTeam.name,
        description: body.description?.trim() ?? dbTeam.description,
        location: body.location?.trim() ?? dbTeam.location ?? "",
        blog: cleanWebsite ?? dbTeam.website ?? "",
      });
    }

    const updated = await upsertTeamOrganization({
      name: body.name?.trim() || dbTeam.name,
      slug: dbTeam.slug,
      description: body.description?.trim() || dbTeam.description,
      mission: dbTeam.mission,
      avatar: dbTeam.avatar,
      coverImage: dbTeam.coverImage,
      location: body.location?.trim() || dbTeam.location,
      website: cleanWebsite ?? dbTeam.website,
      topics: dbTeam.topics,
      creatorUserId: currentUser.id,
      creatorRole: "Lead",
    });

    return NextResponse.json(
      { organization: updated, githubUpdated: Boolean(body.pushToGitHub) },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (error) {
    if (error instanceof GitHubApiError) {
      return NextResponse.json(
        { error: error.message, code: error.code },
        { status: error.status },
      );
    }
    return NextResponse.json(
      { error: "Failed to update organization." },
      { status: 500 },
    );
  }
}
