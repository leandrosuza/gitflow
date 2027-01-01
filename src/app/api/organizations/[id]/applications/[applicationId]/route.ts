import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { getOrganizationByIdOrSlug, reviewApplication } from "@/lib/db/queries";
import { getGitHubOrgMembershipRole } from "@/lib/github-api";

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string; applicationId: string }> },
) {
  const currentUser = await getCurrentUser();
  if (!currentUser) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id, applicationId } = await params;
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

  const body = await request.json();
  const { status } = body as { status: "approved" | "rejected" };

  if (status !== "approved" && status !== "rejected") {
    return NextResponse.json({ error: "Invalid status" }, { status: 400 });
  }

  const result = await reviewApplication(applicationId, status, currentUser.id);

  if (!result.success) {
    return NextResponse.json({ error: result.message }, { status: 400 });
  }

  return NextResponse.json({ success: true, message: result.message });
}
