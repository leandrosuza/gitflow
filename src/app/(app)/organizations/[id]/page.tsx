import { notFound } from "next/navigation";
import { Suspense } from "react";
import { getCurrentUser } from "@/lib/auth";
import { getOrganizationByIdOrSlug, getOrganizationMembers } from "@/lib/db/queries";
import { getGitHubOrgMembers, getGitHubOrgRepos } from "@/lib/github-api";
import { OrganizationDetailClient } from "./organization-detail-client";
import { Card } from "@/components/ui/card";
import { Octicon } from "@/components/ui/octicon";
import { BackButton } from "@/components/ui/back-button";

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
  const dbMembers = await getOrganizationMembers(dbOrg.id);
  const currentMembership = currentUser ? dbMembers.find((m: any) => m.id === currentUser.id) : null;

  // Try to get GitHub members if user is authenticated
  let githubTeamMembers: Array<{
    id: string;
    name: string;
    username: string;
    avatar: string;
    role: "Lead" | "Core Member" | "Member";
    joinedAt: string;
  }> = [];

  // Try to get GitHub repos if user is authenticated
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

  if (currentUser) {
    try {
      const [ghMembers, ghRepos] = await Promise.all([
        getGitHubOrgMembers(currentUser.id, dbOrg.slug, 20),
        getGitHubOrgRepos(currentUser.id, dbOrg.slug, 30),
      ]);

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
          languageColor: getLanguageColor(lang),
          stars: repo.stargazers_count,
          forks: repo.forks_count,
          issues: repo.open_issues_count,
          pullRequests: 0,
          owner: dbOrg.slug,
        };
      });
    } catch {
      // GitHub fetch failed, use DB members
    }
  }

  // Use GitHub members if available, otherwise fall back to DB members
  const teamMembers = githubTeamMembers.length > 0 
    ? githubTeamMembers 
    : dbMembers.map((m: any) => ({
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

  // Use GitHub repos if available
  const teamProjects = githubRepos.length > 0
    ? githubRepos
    : [] as Array<{
        id: string;
        name: string;
        description: string;
        language: string;
        languageColor: string;
        stars: number;
        forks: number;
        issues: number;
        pullRequests: number;
      }>;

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
    members: teamMembers.length,
    projects: 0,
    xp: dbOrg.xp,
    isMember,
    isAdmin: currentMembership?.role === "Lead",
    isCreator: currentUser ? dbOrg.creatorUserId === currentUser.id : false,
    creatorUserId: dbOrg.creatorUserId,
    topics: dbOrg.topics,
    teamMembers,
    teamProjects,
    activities: [],
    githubSynced: githubTeamMembers.length > 0,
    githubUrl: githubTeamMembers.length > 0 ? `https://github.com/${dbOrg.slug}` : undefined,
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
      <div className="mx-auto max-w-2xl space-y-6 px-6 py-16">
        <BackButton
          fallbackHref="/organizations"
          fallbackLabel="Back to Organizations"
        />
        <Card className="flex flex-col items-center justify-center border-dashed px-6 py-16 text-center">
          <Octicon
            name="organization"
            className="mb-3 h-8 w-8 text-fg-subtle"
          />
          <p className="text-sm font-medium text-fg">Loading organization...</p>
        </Card>
      </div>
    </div>
  );
}
