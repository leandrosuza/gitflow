import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { getUserGitHubToken } from "@/lib/db/queries";

export async function POST(request: Request) {
  try {
    const { usernames } = await request.json();

    if (!Array.isArray(usernames) || usernames.length === 0) {
      return NextResponse.json({ error: "Invalid usernames" }, { status: 400 });
    }

    const user = await getCurrentUser();
    if (!user) {
      // Return all as false if not authenticated
      const result: Record<string, boolean> = {};
      usernames.forEach((username: string) => {
        result[username] = false;
      });
      return NextResponse.json(result);
    }

    const token = await getUserGitHubToken(user.id);
    if (!token) {
      // Return all as false if no token
      const result: Record<string, boolean> = {};
      usernames.forEach((username: string) => {
        result[username] = false;
      });
      return NextResponse.json(result);
    }

    const headers: HeadersInit = {
      Accept: "application/vnd.github+json",
      "User-Agent": "GitFlow/1.0",
      Authorization: `Bearer ${token}`,
    };

    // Check following status for all users in parallel
    const promises = usernames.map((username: string) =>
      fetch(`https://api.github.com/user/following/${username}`, {
        headers,
        cache: "no-store",
      })
        .then(res => ({ username, isFollowing: res.ok }))
        .catch(err => ({ username, isFollowing: false }))
    );

    const results = await Promise.all(promises);

    // Convert to map for easy lookup
    const followingMap: Record<string, boolean> = {};
    results.forEach(({ username, isFollowing }) => {
      followingMap[username] = isFollowing;
    });

    return NextResponse.json(followingMap);
  } catch (error) {
    console.error("Failed to check batch following status:", error);
    return NextResponse.json({ error: "Failed to check following status" }, { status: 500 });
  }
}
