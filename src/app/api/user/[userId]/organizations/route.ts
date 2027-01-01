import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { getUserOrganizations } from "@/lib/db/queries";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ userId: string }> }
) {
  const { userId } = await params;

  try {
    const organizations = await getUserOrganizations(userId);
    return NextResponse.json(organizations);
  } catch (error) {
    console.error("Failed to fetch user organizations:", error);
    return NextResponse.json(
      { error: "Failed to fetch user organizations" },
      { status: 500 }
    );
  }
}
