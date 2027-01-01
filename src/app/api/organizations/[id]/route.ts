import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { db } from "@/lib/db/client";
import { organizations } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import {
  getOrganizationByIdOrSlug,
  getOrganizationMembers,
  setOrganizationMembership,
  upsertOrganization,
  getUserById,
} from "@/lib/db/queries";
import {
  GitHubApiError,
  getGitHubOrgDetails,
  getGitHubOrgMembers,
  getGitHubOrgMembershipRole,
  getGitHubOrgRepos,
  updateGitHubOrgProfile,
  removeGitHubOrgMember,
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

  const { id } = await params;
  const decodedId = decodeURIComponent(id).trim();
  const dbOrg = await getOrganizationByIdOrSlug(decodedId);

  if (!dbOrg) {
    return NextResponse.json(
      { error: "Organization not found" },
      { status: 404 },
    );
  }

  const dbMembers = await getOrganizationMembers(dbOrg.id);
  const currentMembership = currentUser ? dbMembers.find((m) => m.id === currentUser.id) : null;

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

  // Only fetch GitHub data if user is authenticated
  let githubTeamMembers: Array<{
    id: string;
    name: string;
    username: string;
    avatar: string;
    role: string;
    joinedAt: string;
  }> = [];

  if (currentUser) {
    try {
      const [ghOrg, ghMembership, ghRepos, ghMembers] = await Promise.all([
        getGitHubOrgDetails(currentUser.id, dbOrg.slug),
        getGitHubOrgMembershipRole(currentUser.id, dbOrg.slug),
        getGitHubOrgRepos(currentUser.id, dbOrg.slug, 12),
        getGitHubOrgMembers(currentUser.id, dbOrg.slug, 20),
      ]);

      githubSynced = Boolean(ghOrg);
      githubUrl = ghOrg.html_url;
      if (ghMembers.length > githubMembersCount) {
        githubMembersCount = ghMembers.length;
      }

      // Map GitHub members to team members format
      githubTeamMembers = ghMembers.map((member) => ({
        id: member.id.toString(),
        name: member.login,
        username: member.login,
        avatar: member.avatar_url || "",
        role: (member.role === "admin" ? "Lead" : "Member") as "Lead" | "Core Member" | "Member",
        joinedAt: "",
      }));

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
          owner: dbOrg.slug,
        };
      });

      if (ghMembership?.role === "admin" && !currentMembership) {
        githubSynced = true;
      }
    } catch {
      // Organization may exist only in GitFlow DB
    }
  }

  // Use GitHub members if available, otherwise fall back to DB members
  const teamMembers = githubTeamMembers.length > 0 
    ? githubTeamMembers 
    : dbMembers.map((m) => ({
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

  // Check if current user is member based on GitHub membership
  const isGitHubMember = currentUser && githubTeamMembers.some(m => m.username === currentUser.githubUsername);
  const isMember = isGitHubMember || Boolean(currentMembership);

  const organization = {
    id: dbOrg.id,
    name: dbOrg.name,
    slug: dbOrg.slug,
    description: dbOrg.description,
    avatar: dbOrg.avatar ?? "",
    coverImage: dbOrg.coverImage ?? "",
    location: dbOrg.location ?? "Remote",
    website: dbOrg.website ?? undefined,
    createdAt: dbOrg.createdAt.toLocaleDateString("en-US", {
      month: "long",
      year: "numeric",
    }),
    members: Math.max(dbMembers.length, githubMembersCount),
    projects: githubRepos.length,
    xp: dbOrg.xp,
    isMember,
    isAdmin: currentMembership?.role === "Lead",
    isCreator: currentUser ? dbOrg.creatorUserId === currentUser.id : false,
    creatorUserId: dbOrg.creatorUserId,
    topics: dbOrg.topics,
    teamMembers,
    teamProjects: githubRepos,
    activities: [],
    githubSynced,
    githubUrl,
  };

  return NextResponse.json(
    { organization },
    { headers: { "Cache-Control": "no-store" } },
  );
}

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const currentUser = await getCurrentUser();
  if (!currentUser) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  const dbOrg = await getOrganizationByIdOrSlug(decodeURIComponent(id).trim());
  if (!dbOrg) {
    return NextResponse.json(
      { error: "Organization not found" },
      { status: 404 },
    );
  }

  const body = (await request.json().catch(() => ({}))) as {
    action?: "join" | "leave" | "sync_github" | "delete" | "remove_member";
    username?: string;
  };

  if (body.action === "delete") {
    // Allow creator, admin in DB, or admin in GitHub to delete
    const members = await getOrganizationMembers(dbOrg.id);
    const isAdmin = members.some((m) => m.id === currentUser.id && m.role === "Lead");
    
    // Check GitHub role as fallback
    let isGitHubAdmin = false;
    try {
      const githubRole = await getGitHubOrgMembershipRole(currentUser.id, dbOrg.slug);
      isGitHubAdmin = githubRole?.role === "admin";
    } catch {
      // If GitHub check fails, continue without it
    }
    
    if (dbOrg.creatorUserId !== currentUser.id && !isAdmin && !isGitHubAdmin) {
      return NextResponse.json(
        { error: "Only the creator or admin can delete this organization" },
        { status: 403 },
      );
    }

    await db.delete(organizations).where(eq(organizations.id, dbOrg.id));
    return NextResponse.json({ success: true });
  }

  if (body.action === "remove_member") {
    if (!body.username) {
      return NextResponse.json({ error: "Username is required" }, { status: 400 });
    }

    // Check if current user is admin
    const members = await getOrganizationMembers(dbOrg.id);
    const isAdmin = members.some((m) => m.id === currentUser.id && m.role === "Lead");
    
    // Check GitHub role as fallback
    let isGitHubAdmin = false;
    try {
      const githubRole = await getGitHubOrgMembershipRole(currentUser.id, dbOrg.slug);
      isGitHubAdmin = githubRole?.role === "admin";
    } catch {
      // If GitHub check fails, continue without it
    }

    if (!isAdmin && !isGitHubAdmin) {
      return NextResponse.json(
        { error: "Only admins can remove members" },
        { status: 403 },
      );
    }

    // Remove from GitHub
    const result = await removeGitHubOrgMember(currentUser.id, dbOrg.slug, body.username);
    if (!result.success) {
      return NextResponse.json({ error: result.error }, { status: 400 });
    }

    // Remove from local DB (cascade will handle organization_members)
    return NextResponse.json({ success: true });
  }

  if (body.action === "sync_github") {
    try {
      const ghOrg = await getGitHubOrgDetails(currentUser.id, dbOrg.slug);
      const membership = await getGitHubOrgMembershipRole(
        currentUser.id,
        dbOrg.slug,
      );
      const updated = await upsertOrganization({
        name: ghOrg.name || dbOrg.name,
        slug: dbOrg.slug,
        description: ghOrg.description?.trim() || dbOrg.description,
        avatar: ghOrg.avatar_url ?? dbOrg.avatar,
        coverImage: dbOrg.coverImage,
        location: ghOrg.location?.trim() || dbOrg.location,
        website: safeExternalUrl(ghOrg.blog?.trim() || undefined) ?? dbOrg.website,
        topics: dbOrg.topics,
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

  const members = await getOrganizationMembers(dbOrg.id);
  const currentlyMember = members.some((m) => m.id === currentUser.id);
  const shouldJoin =
    body.action === "join"
      ? true
      : body.action === "leave"
        ? false
        : !currentlyMember;

  const result = await setOrganizationMembership(dbOrg.id, currentUser.id, shouldJoin);
  return NextResponse.json(result, {
    headers: { "Cache-Control": "no-store" },
  });
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const currentUser = await getCurrentUser();
  if (!currentUser) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  const dbOrg = await getOrganizationByIdOrSlug(decodeURIComponent(id).trim());
  if (!dbOrg) {
    return NextResponse.json(
      { error: "Organization not found" },
      { status: 404 },
    );
  }

  const members = await getOrganizationMembers(dbOrg.id);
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
      await updateGitHubOrgProfile(currentUser.id, dbOrg.slug, {
        name: body.name?.trim() || dbOrg.name,
        description: body.description?.trim() ?? dbOrg.description,
        location: body.location?.trim() ?? dbOrg.location ?? "",
        blog: cleanWebsite ?? dbOrg.website ?? "",
      });
    }

    const updated = await upsertOrganization({
      name: body.name?.trim() || dbOrg.name,
      slug: dbOrg.slug,
      description: body.description?.trim() || dbOrg.description,
      avatar: dbOrg.avatar,
      coverImage: dbOrg.coverImage,
      location: body.location?.trim() || dbOrg.location,
      website: cleanWebsite ?? dbOrg.website,
      topics: dbOrg.topics,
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
