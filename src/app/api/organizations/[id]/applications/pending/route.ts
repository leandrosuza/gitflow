import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { getOrganizationByIdOrSlug, getApplicationsByOrganization } from "@/lib/db/queries";
import { getGitHubOrgMembershipRole } from "@/lib/github-api";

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

  // Check if user is admin on GitHub
  let isAdmin = false;
  try {
    const githubRole = await getGitHubOrgMembershipRole(currentUser.id, dbOrg.slug);
    isAdmin = githubRole?.role === "admin";
  } catch {
    // If GitHub check fails, isAdmin remains false
  }

  if (!isAdmin) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const applications = await getApplicationsByOrganization(dbOrg.id);

  return NextResponse.json({ applications });
}
