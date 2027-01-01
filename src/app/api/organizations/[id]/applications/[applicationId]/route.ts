import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { getOrganizationByIdOrSlug, getOrganizationMembers, reviewApplication, getUserById } from "@/lib/db/queries";
import { inviteUserToGitHubOrg } from "@/lib/github-api";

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

  // Check if user is admin (creator or Lead)
  const members = await getOrganizationMembers(dbOrg.id);
  const isAdmin = dbOrg.creatorUserId === currentUser.id || 
                members.some((m) => m.id === currentUser.id && m.role === "Lead");

  if (!isAdmin) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = await request.json();
  const { status } = body as { status: "approved" | "rejected" };

  if (status !== "approved" && status !== "rejected") {
    return NextResponse.json({ error: "Invalid status" }, { status: 400 });
  }

  const result = await reviewApplication(applicationId, status, currentUser.id, dbOrg.slug);

  if (!result.success) {
    return NextResponse.json({ error: result.message }, { status: 400 });
  }

  // If approved, send GitHub invitation
  if (status === "approved" && result.application) {
    const applicant = await getUserById(result.application.userId);
    if (applicant?.githubUsername) {
      const inviteResult = await inviteUserToGitHubOrg(
        currentUser.id,
        dbOrg.slug,
        applicant.githubUsername,
        "member"
      );
      
      if (!inviteResult.success) {
        console.error("[GitHub Invite] Failed:", inviteResult.error);
        // Don't fail the whole operation if GitHub invite fails
        // The user is already added to GitFlow org
      }
    }
  }

  return NextResponse.json({ success: true, message: result.message });
}
