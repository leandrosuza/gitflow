import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { isAllowedRequestOrigin } from "@/lib/oauth";
import { getOrganizationByIdOrSlug, createApplication, getUserApplicationStatus } from "@/lib/db/queries";

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  if (!isAllowedRequestOrigin(request.headers.get("origin"), request)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const currentUser = await getCurrentUser();
  if (!currentUser) {
    console.log(`[${new Date().toISOString()}] [unknown] POST /organizations/[id]/applications - Unauthorized`);
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  const dbOrg = await getOrganizationByIdOrSlug(id);

  if (!dbOrg) {
    console.log(`[${new Date().toISOString()}] [${currentUser.username} (${currentUser.id})] POST /organizations/[id]/applications - Org not found: ${id}`);
    return NextResponse.json({ error: "Organization not found" }, { status: 404 });
  }

  console.log(`[${new Date().toISOString()}] [${currentUser.username} (${currentUser.id})] POST /organizations/[id]/applications - Org: ${dbOrg.slug}`);

  const result = await createApplication(dbOrg.id, currentUser.id);

  if (!result.success) {
    console.log(`[${new Date().toISOString()}] [${currentUser.username} (${currentUser.id})] POST /organizations/[id]/applications - Failed: ${result.message}`);
    return NextResponse.json({ error: result.message }, { status: 400 });
  }

  console.log(`[${new Date().toISOString()}] [${currentUser.username} (${currentUser.id})] POST /organizations/[id]/applications - Success: ${result.message}`);
  return NextResponse.json(
    { success: true, message: result.message },
    { headers: { "Cache-Control": "no-store" } },
  );
}

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const currentUser = await getCurrentUser();
  if (!currentUser) {
    console.log(`[${new Date().toISOString()}] [unknown] GET /organizations/[id]/applications - Unauthorized`);
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  const dbOrg = await getOrganizationByIdOrSlug(id);

  if (!dbOrg) {
    console.log(`[${new Date().toISOString()}] [${currentUser.username} (${currentUser.id})] GET /organizations/[id]/applications - Org not found: ${id}`);
    return NextResponse.json({ error: "Organization not found" }, { status: 404 });
  }

  console.log(`[${new Date().toISOString()}] [${currentUser.username} (${currentUser.id})] GET /organizations/[id]/applications - Org: ${dbOrg.slug}`);

  const application = await getUserApplicationStatus(dbOrg.id, currentUser.id);

  return NextResponse.json(
    { application },
    { headers: { "Cache-Control": "no-store" } },
  );
}
