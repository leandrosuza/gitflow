import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { isAllowedRequestOrigin } from "@/lib/oauth";
import { getOrganizationByIdOrSlug, reviewApplication } from "@/lib/db/queries";
import { getGitHubOrgMembershipRole } from "@/lib/github-api";

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string; applicationId: string }> },
) {
  if (!isAllowedRequestOrigin(request.headers.get("origin"), request)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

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

  let body: { status?: unknown };
  try {
    body = (await request.json()) as { status?: unknown };
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload" }, { status: 400 });
  }

  const { status } = body;

  if (status !== "approved" && status !== "rejected") {
    return NextResponse.json({ error: "Invalid status" }, { status: 400 });
  }

  const result = await reviewApplication(applicationId, dbOrg.id, status, currentUser.id);

  if (!result.success) {
    return NextResponse.json({ error: result.message }, { status: 400 });
  }

  return NextResponse.json(
    { success: true, message: result.message },
    { headers: { "Cache-Control": "no-store" } },
  );
}
