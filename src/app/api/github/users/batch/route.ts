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

    const headers: HeadersInit = {
      Accept: "application/vnd.github+json",
      "User-Agent": "GitFlow/1.0",
    };

    if (token) {
      headers["Authorization"] = `Bearer ${token}`;
    }

    const results = await Promise.all(
      usernames.map((username) =>
        fetch(`https://api.github.com/users/${encodeURIComponent(username)}`, {
          headers,
          cache: "no-store",
        })
          .then((res) => (res.ok ? res.json() : null))
          .catch(() => null),
      ),
    );

    const userMap: Record<string, { followers: number; following: number; repos: number; bio: string | null }> = {};
    results.forEach((data, index) => {
      if (data && typeof data === "object" && !("error" in data)) {
        userMap[usernames[index]] = {
          followers: data.followers,
          following: data.following,
          repos: data.public_repos,
          bio: data.bio || null,
        };
      }
    });

    return NextResponse.json(userMap, {
      headers: { "Cache-Control": "no-store" },
    });
  } catch (error) {
    console.error("Failed to fetch batch GitHub users:", error);
    return NextResponse.json({ error: "Failed to fetch GitHub users" }, { status: 500 });
  }
}
