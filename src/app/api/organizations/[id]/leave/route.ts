import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { isAllowedRequestOrigin } from "@/lib/oauth";
import { getOrganizationByIdOrSlug, removeOrganizationMember } from "@/lib/db/queries";

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  if (!isAllowedRequestOrigin(request.headers.get("origin"), request)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const currentUser = await getCurrentUser();
  if (!currentUser) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  const dbOrg = await getOrganizationByIdOrSlug(id);

  if (!dbOrg) {
    return NextResponse.json({ error: "Organization not found" }, { status: 404 });
  }

  // Cannot leave if you're the creator
  if (dbOrg.creatorUserId === currentUser.id) {
    return NextResponse.json({ error: "Cannot leave your own organization" }, { status: 400 });
  }

  const result = await removeOrganizationMember(dbOrg.id, currentUser.id);

  if (!result.success) {
    return NextResponse.json({ error: result.error }, { status: 400 });
  }

  return NextResponse.json(
    { success: true, message: "Left organization" },
    { headers: { "Cache-Control": "no-store" } },
  );
}
