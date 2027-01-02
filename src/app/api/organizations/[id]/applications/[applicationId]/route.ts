import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { isAllowedRequestOrigin } from "@/lib/oauth";
import { getOrganizationByIdOrSlug, reviewApplication } from "@/lib/db/queries";

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string; applicationId: string }> },
) {
  if (!isAllowedRequestOrigin(request.headers.get("origin"), request)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const currentUser = await getCurrentUser();
  if (!currentUser) {
    console.log(`[${new Date().toISOString()}] [unknown] POST /organizations/[id]/applications/[id] - Unauthorized`);
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id, applicationId } = await params;
  const dbOrg = await getOrganizationByIdOrSlug(id);

  if (!dbOrg) {
    console.log(`[${new Date().toISOString()}] [${currentUser.username} (${currentUser.id})] POST /organizations/[id]/applications/[id] - Org not found: ${id}`);
    return NextResponse.json({ error: "Organization not found" }, { status: 404 });
  }

  // Check if user is admin (creator)
  const isAdmin = dbOrg.creatorUserId === currentUser.id;

  if (!isAdmin) {
    console.log(`[${new Date().toISOString()}] [${currentUser.username} (${currentUser.id})] POST /organizations/[id]/applications/[id] - Forbidden - not admin`);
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

  console.log(`[${new Date().toISOString()}] [${currentUser.username} (${currentUser.id})] POST /organizations/[id]/applications/[id] - Reviewing app ${applicationId} as ${status}`);

  const result = await reviewApplication(applicationId, dbOrg.id, status, currentUser.id);

  if (!result.success) {
    console.log(`[${new Date().toISOString()}] [${currentUser.username} (${currentUser.id})] POST /organizations/[id]/applications/[id] - Failed: ${result.message}`);
    return NextResponse.json({ error: result.message }, { status: 400 });
  }

  console.log(`[${new Date().toISOString()}] [${currentUser.username} (${currentUser.id})] POST /organizations/[id]/applications/[id] - Success: ${result.message}`);
  return NextResponse.json(
    { success: true, message: result.message },
    { headers: { "Cache-Control": "no-store" } },
  );
}
