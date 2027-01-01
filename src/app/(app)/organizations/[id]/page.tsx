import { notFound } from "next/navigation";
import { Suspense } from "react";
import { getCurrentUser } from "@/lib/auth";
import { getOrganizationByIdOrSlug, getUserApplicationStatus } from "@/lib/db/queries";
import { getGitHubOrgMembers, getGitHubOrgRepos, getGitHubOrgMembershipRole } from "@/lib/github-api";
import { OrganizationDetailClient } from "./organization-detail-client";

const LANGUAGE_COLORS: Record<string, string> = {
  TypeScript: "#3178c6",
  JavaScript: "#f1e05a",
  Python: "#3572a5",
  Go: "#00add8",
  Rust: "#dea584",
  Java: "#b07219",
  CSS: "#563d7c",
  HTML: "#e34c26",
  Other: "#8b949e",
};

function getLanguageColor(language: string): string {
  return LANGUAGE_COLORS[language] || "#8b949e";
}

export const instant = false;

async function buildOrganizationData(dbOrg: any, currentUser: any) {
  // Get GitHub members and repos if user is authenticated
  let githubTeamMembers: Array<{
    id: string;
    name: string;
    username: string;
    avatar: string;
    role: "Lead" | "Core Member" | "Member";
    joinedAt: string;
  }> = [];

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
  }> = [];

  // Check if user is admin on GitHub
  let isAdmin = false;

  if (currentUser) {
    try {
      const [ghMembers, ghRepos, ghMembership] = await Promise.all([
        getGitHubOrgMembers(currentUser.id, dbOrg.slug, 20),
        getGitHubOrgRepos(currentUser.id, dbOrg.slug, 30),
        getGitHubOrgMembershipRole(currentUser.id, dbOrg.slug),
      ]);

      isAdmin = ghMembership?.role === "admin";

      githubTeamMembers = ghMembers.map((member) => ({
        id: member.id.toString(),
        name: member.login,
        username: member.login,
        avatar: member.avatar_url || "",
        role: (member.role === "admin" ? "Lead" : "Member") as "Lead" | "Core Member" | "Member",
        joinedAt: new Date().toISOString(),
      }));

      githubRepos = ghRepos.map((repo) => {
        const lang = repo.language || "Other";
        return {
          id: repo.full_name,
          name: repo.name,
          description: repo.description || "GitHub repository",
          language: lang,
          languageColor: getLanguageColor(lang),
          stars: repo.stargazers_count,
          forks: repo.forks_count,
          issues: repo.open_issues_count,
          pullRequests: 0,
          owner: dbOrg.slug,
        };
      });
    } catch {
      // GitHub fetch failed
    }
  }

  // Use GitHub members only (no DB fallback)
  const teamMembers = githubTeamMembers;

  // Use GitHub repos if available
  const teamProjects = githubRepos;

  // Check if current user is member based on GitHub membership
  const isMember = currentUser && githubTeamMembers.some(m => m.username === currentUser.githubUsername);

  // Get application status if user is authenticated
  let applicationStatus = null;
  if (currentUser && !isMember) {
    applicationStatus = await getUserApplicationStatus(dbOrg.id, currentUser.id);
  }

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
    members: teamMembers.length,
    projects: teamProjects.length,
    xp: dbOrg.xp,
    isMember,
    isAdmin,
    isCreator: currentUser ? dbOrg.creatorUserId === currentUser.id : false,
    creatorUserId: dbOrg.creatorUserId,
    topics: dbOrg.topics,
    teamMembers,
    teamProjects,
    activities: [],
    githubSynced: githubTeamMembers.length > 0,
    githubUrl: githubTeamMembers.length > 0 ? `https://github.com/${dbOrg.slug}` : undefined,
    applicationStatus,
  };

  return organization;
}

export default async function OrganizationPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  
  return (
    <Suspense fallback={<OrganizationLoading />}>
      <OrganizationContent id={id} />
    </Suspense>
  );
}

async function OrganizationContent({ id }: { id: string }) {
  const currentUser = await getCurrentUser();
  const decodedId = decodeURIComponent(id).trim();
  const dbOrg = await getOrganizationByIdOrSlug(decodedId);

  if (!dbOrg) {
    return notFound();
  }

  const organization = await buildOrganizationData(dbOrg, currentUser);

  return <OrganizationDetailClient initialOrganization={organization} />;
}

function OrganizationLoading() {
  return (
    <div className="min-h-screen bg-bg">
      <div className="border-b border-border-muted">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex h-16 items-center gap-4">
            <div className="h-8 w-8 animate-pulse rounded-none bg-border-muted" />
            <div className="h-4 w-32 animate-pulse rounded-none bg-border-muted" />
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-4">
          <div className="lg:col-span-3 space-y-6">
            <div className="h-48 animate-pulse rounded-none bg-border-muted" />
            <div className="space-y-4 px-6">
              <div className="flex items-start gap-4">
                <div className="h-24 w-24 animate-pulse rounded-none bg-border-muted" />
                <div className="flex-1 space-y-2">
                  <div className="h-8 w-48 animate-pulse rounded-none bg-border-muted" />
                  <div className="h-4 w-32 animate-pulse rounded-none bg-border-muted" />
                  <div className="h-4 w-24 animate-pulse rounded-none bg-border-muted" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="h-16 animate-pulse rounded-none bg-border-muted" />
                <div className="h-16 animate-pulse rounded-none bg-border-muted" />
              </div>
              <div className="h-10 animate-pulse rounded-none bg-border-muted" />
              <div className="space-y-3">
                <div className="h-24 animate-pulse rounded-none bg-border-muted" />
                <div className="h-24 animate-pulse rounded-none bg-border-muted" />
                <div className="h-24 animate-pulse rounded-none bg-border-muted" />
              </div>
            </div>
          </div>

          <div className="lg:col-span-1 space-y-4">
            <div className="h-32 animate-pulse rounded-none bg-border-muted" />
            <div className="h-32 animate-pulse rounded-none bg-border-muted" />
          </div>
        </div>
      </div>
    </div>
  );
}
