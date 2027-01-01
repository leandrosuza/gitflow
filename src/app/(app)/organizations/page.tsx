import { getAllOrganizations } from "@/lib/db/queries";
import { OrganizationsPageClient } from "./organizations-client";

export default async function OrganizationsPage() {
  const organizations = await getAllOrganizations();

  return <OrganizationsPageClient initialOrganizations={organizations} />;
}
