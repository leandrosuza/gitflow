import { notFound } from "next/navigation";
import { Suspense } from "react";
import { OrganizationDetailClient } from "./organization-detail-client";
import { Card } from "@/components/ui/card";
import { Octicon } from "@/components/ui/octicon";
import { BackButton } from "@/components/ui/back-button";

export const instant = false;

async function fetchOrganization(id: string) {
  const response = await fetch(`${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/api/organizations/${id}`, {
    cache: "no-store",
    credentials: "include",
  });

  if (!response.ok) {
    return null;
  }

  return response.json();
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
  const data = await fetchOrganization(id);

  if (!data) {
    return notFound();
  }

  // Extract organization from response
  const organization = data.organization || data;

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
