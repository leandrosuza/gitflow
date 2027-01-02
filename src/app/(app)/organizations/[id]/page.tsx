import { notFound } from "next/navigation";
import { Suspense } from "react";
import { getCurrentUser } from "@/lib/auth";
import { getOrganizationByIdOrSlug, getUserApplicationStatus, getOrganizationMembers, isUserOrganizationMember } from "@/lib/db/queries";
import { OrganizationDetailClient } from "./organization-detail-client";

export const instant = false;

async function buildOrganizationData(dbOrg: any, currentUser: any) {
  // Fetch members from organization_members table (local DB)
  const dbMembers = await getOrganizationMembers(dbOrg.id);
  
  // Fetch creator user info
  let creatorUser = null;
  if (dbOrg.creatorUserId) {
    // Creator should be an admin member
    const creatorMember = dbMembers.find(m => m.userId === dbOrg.creatorUserId);
    if (!creatorMember) {
      // Add creator as admin if not in members
      try {
        // Need to fetch creator user info from users table
        const { getUserById } = await import("@/lib/db/queries");
        creatorUser = await getUserById(dbOrg.creatorUserId);
        if (creatorUser) {
          dbMembers.unshift({
            id: `creator-${dbOrg.creatorUserId}`,
            userId: dbOrg.creatorUserId,
            name: creatorUser.name || creatorUser.username,
            username: creatorUser.username,
            avatar: creatorUser.avatar || "",
            role: "Lead",
            joinedAt: dbOrg.createdAt.toISOString(),
          });
        }
      } catch (error) {
        console.error("Failed to fetch creator user:", error);
      }
    }
  }

  const teamMembers = dbMembers.map((member) => ({
    id: member.id,
    name: member.name,
    username: member.username,
    avatar: member.avatar,
    role: member.role,
    joinedAt: member.joinedAt,
  }));

  // TODO: Fetch repos from organization_repos table (local DB)
  const teamProjects: Array<{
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

  // Check if current user is creator (admin)
  const isAdmin = currentUser ? dbOrg.creatorUserId === currentUser.id : false;
  const isMember = currentUser ? await isUserOrganizationMember(dbOrg.id, currentUser.id) : false;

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
