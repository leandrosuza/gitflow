import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { getOrganizationByIdOrSlug, getApplicationsByOrganization, getOrganizationMembers } from "@/lib/db/queries";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const currentUser = await getCurrentUser();
  if (!currentUser) {
    console.log(`[${new Date().toISOString()}] [unknown] GET /organizations/[id]/applications/pending - Unauthorized`);
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  const dbOrg = await getOrganizationByIdOrSlug(id);

  if (!dbOrg) {
    console.log(`[${new Date().toISOString()}] [${currentUser.username} (${currentUser.id})] GET /organizations/[id]/applications/pending - Org not found: ${id}`);
    return NextResponse.json({ error: "Organization not found" }, { status: 404 });
  }

  console.log(`[${new Date().toISOString()}] [${currentUser.username} (${currentUser.id})] GET /organizations/[id]/applications/pending - Org: ${dbOrg.slug}, Creator: ${dbOrg.creatorUserId}`);

  // Check if user is admin (creator or has admin role)
  const isCreator = dbOrg.creatorUserId === currentUser.id;
  let isAdmin = isCreator;
  
  if (!isCreator) {
    // Check if user has admin role in organization
    const members = await getOrganizationMembers(dbOrg.id);
    const userMember = members.find(m => m.userId === currentUser.id);
    isAdmin = userMember?.role === "admin";
  }

  if (!isAdmin) {
    console.log(`[${new Date().toISOString()}] [${currentUser.username} (${currentUser.id})] GET /organizations/[id]/applications/pending - Forbidden - not admin`);
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const applications = await getApplicationsByOrganization(dbOrg.id);
  console.log(`[${new Date().toISOString()}] [${currentUser.username} (${currentUser.id})] GET /organizations/[id]/applications/pending - Found ${applications.length} applications`);

  return NextResponse.json(
    { applications },
    { headers: { "Cache-Control": "no-store" } },
  );
}
