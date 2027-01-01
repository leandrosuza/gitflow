import { getOrganizationByIdOrSlug, getOrganizationMembers } from "@/lib/db/queries";
import { notFound } from "next/navigation";
import { OrganizationDetailClient } from "./organization-detail-client";

export default async function OrganizationDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const organization = await getOrganizationByIdOrSlug(id);

  if (!organization) {
    notFound();
  }

  const members = await getOrganizationMembers(organization.id);

  return (
    <OrganizationDetailClient
      organization={organization}
      initialMembers={members}
    />
  );
}
