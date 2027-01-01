import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { followUser, unfollowUser, getUserByUsername } from "@/lib/db/queries";
import { isAllowedRequestOrigin } from "@/lib/oauth";

export async function POST(request: Request) {
  if (!isAllowedRequestOrigin(request.headers.get("origin"))) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
  }

  const body = await request.json();
  const { targetUserId, action } = body;

  if (!targetUserId || !action) {
    return NextResponse.json({ error: "Missing targetUserId or action" }, { status: 400 });
  }

  if (targetUserId === user.id) {
    return NextResponse.json({ error: "Cannot follow yourself" }, { status: 400 });
  }

  try {
    const targetUser = await getUserByUsername(targetUserId);
    if (!targetUser) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    if (action === "follow") {
      await followUser(user.id, targetUser.id, targetUser.githubUsername ?? undefined);
    } else if (action === "unfollow") {
      await unfollowUser(user.id, targetUser.id, targetUser.githubUsername ?? undefined);
    } else {
      return NextResponse.json({ error: "Invalid action" }, { status: 400 });
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Failed to toggle follow:", error);
    return NextResponse.json({ error: "Failed to toggle follow" }, { status: 500 });
  }
}
