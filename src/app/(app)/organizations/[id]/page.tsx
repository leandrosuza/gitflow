import { notFound } from "next/navigation";
import { OrganizationDetailClient } from "./organization-detail-client";

export default async function OrganizationPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  
  try {
    const response = await fetch(`${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/api/organizations/${id}`, {
      cache: "no-store",
    });

    if (!response.ok) {
      return notFound();
    }

    const organization = await response.json();
    return <OrganizationDetailClient initialOrganization={organization} />;
  } catch (error) {
    console.error("Failed to fetch organization:", error);
    return notFound();
  }
}
