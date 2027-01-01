import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { getUserGitHubToken } from "@/lib/db/queries";
import { isValidGitHubSegment } from "@/lib/github-api";
import { isAllowedRequestOrigin } from "@/lib/oauth";

const MAX_BATCH_SIZE = 50;

export async function POST(request: Request) {
  if (!isAllowedRequestOrigin(request.headers.get("origin"), request)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let body: { usernames?: unknown };
  try {
    body = (await request.json()) as { usernames?: unknown };
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload" }, { status: 400 });
  }

  const rawUsernames = body.usernames;
  if (!Array.isArray(rawUsernames) || rawUsernames.length === 0) {
    return NextResponse.json({ error: "Invalid usernames" }, { status: 400 });
  }

  const usernames = Array.from(
    new Set(
      rawUsernames
        .filter((u): u is string => typeof u === "string")
        .map((u) => u.trim())
        .filter((u) => isValidGitHubSegment(u)),
    ),
  ).slice(0, MAX_BATCH_SIZE);

  if (usernames.length === 0) {
    return NextResponse.json({ error: "No valid usernames provided" }, { status: 400 });
  }

  try {
    const token = await getUserGitHubToken(user.id);
    if (!token) {
      const result: Record<string, boolean> = {};
      for (const username of usernames) {
        result[username] = false;
      }
      return NextResponse.json(result, {
        headers: { "Cache-Control": "no-store" },
      });
    }

    const headers: HeadersInit = {
      Accept: "application/vnd.github+json",
      "User-Agent": "GitFlow/1.0",
      Authorization: `Bearer ${token}`,
    };

    const results = await Promise.all(
      usernames.map((username) =>
        fetch(
          `https://api.github.com/user/following/${encodeURIComponent(username)}`,
          { headers, cache: "no-store" },
        )
          .then((res) => ({ username, isFollowing: res.ok }))
          .catch(() => ({ username, isFollowing: false })),
      ),
    );

    const followingMap: Record<string, boolean> = {};
    for (const { username, isFollowing } of results) {
      followingMap[username] = isFollowing;
    }

    return NextResponse.json(followingMap, {
      headers: { "Cache-Control": "no-store" },
    });
  } catch (error) {
    console.error("Failed to check batch following status:", error);
    return NextResponse.json({ error: "Failed to check following status" }, { status: 500 });
  }
}
