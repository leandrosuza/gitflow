import { notFound } from "next/navigation";
import { Suspense } from "react";
import { getCurrentUser } from "@/lib/auth";
import { getOrganizationByIdOrSlug, getOrganizationMembers } from "@/lib/db/queries";
import { OrganizationDetailClient } from "./organization-detail-client";
import { Card } from "@/components/ui/card";
import { Octicon } from "@/components/ui/octicon";
import { BackButton } from "@/components/ui/back-button";

export const instant = false;

async function buildOrganizationData(dbOrg: any, currentUser: any) {
  const dbMembers = await getOrganizationMembers(dbOrg.id);
  const currentMembership = currentUser ? dbMembers.find((m: any) => m.id === currentUser.id) : null;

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
    members: dbMembers.length,
    projects: 0,
    xp: dbOrg.xp,
    isMember: Boolean(currentMembership),
    isAdmin: currentMembership?.role === "Lead",
    isCreator: currentUser ? dbOrg.creatorUserId === currentUser.id : false,
    creatorUserId: dbOrg.creatorUserId,
    topics: dbOrg.topics,
    teamMembers: dbMembers.map((m: any) => ({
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
    teamProjects: [],
    activities: [],
    githubSynced: false,
    githubUrl: null,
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
