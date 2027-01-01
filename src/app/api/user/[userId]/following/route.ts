import { NextResponse } from "next/server";
import { getUserFollowing } from "@/lib/db/queries";

export async function GET(
  request: Request,
  context: { params: Promise<{ userId: string }> }
) {
  const { searchParams } = new URL(request.url);
  const limit = parseInt(searchParams.get("limit") || "50", 10);
  const offset = parseInt(searchParams.get("offset") || "0", 10);
  const params = await context.params;

  try {
    const following = await getUserFollowing(params.userId, limit, offset);
    return NextResponse.json(following);
  } catch (error) {
    console.error("Failed to fetch following:", error);
    return NextResponse.json({ error: "Failed to fetch following" }, { status: 500 });
  }
}
