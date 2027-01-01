import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { getOrganizationByIdOrSlug, getOrganizationMembers, getApplicationsByOrganization } from "@/lib/db/queries";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const currentUser = await getCurrentUser();
  if (!currentUser) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  const dbOrg = await getOrganizationByIdOrSlug(id);

  if (!dbOrg) {
    return NextResponse.json({ error: "Organization not found" }, { status: 404 });
  }

  // Check if user is admin (creator or Lead)
  const members = await getOrganizationMembers(dbOrg.id);
  const isAdmin = dbOrg.creatorUserId === currentUser.id || 
                members.some((m) => m.id === currentUser.id && m.role === "Lead");

  if (!isAdmin) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const applications = await getApplicationsByOrganization(dbOrg.id);

  return NextResponse.json({ applications });
}
