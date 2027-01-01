import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { getUserGitHubToken } from "@/lib/db/queries";
import { isValidGitHubSegment } from "@/lib/github-api";
import { isAllowedRequestOrigin } from "@/lib/oauth";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ username: string }> }
) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { username } = await params;
  const normalizedUsername = username.trim();
  if (!isValidGitHubSegment(normalizedUsername)) {
    return NextResponse.json({ error: "Invalid username" }, { status: 400 });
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

    const response = await fetch(
      `https://api.github.com/users/${encodeURIComponent(normalizedUsername)}`,
      { headers, cache: "no-store" },
    );

    if (!response.ok) {
      return NextResponse.json(
        { error: "Failed to fetch GitHub user" },
        { status: response.status }
      );
    }

    const data = await response.json();
    return NextResponse.json(data, {
      headers: { "Cache-Control": "no-store" },
    });
  } catch (error) {
    console.error("[GitHubUserAPI] Failed to fetch GitHub user:", error);
    return NextResponse.json(
      { error: "Failed to fetch GitHub user" },
      { status: 500 }
    );
  }
}

// Check if current user is following a specific user
export async function POST(
  request: Request,
  { params }: { params: Promise<{ username: string }> }
) {
  if (!isAllowedRequestOrigin(request.headers.get("origin"), request)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { username } = await params;
  const normalizedUsername = username.trim();
  if (!isValidGitHubSegment(normalizedUsername)) {
    return NextResponse.json({ error: "Invalid username" }, { status: 400 });
  }

  try {
    const token = await getUserGitHubToken(user.id);
    if (!token) {
      return NextResponse.json(
        { isFollowing: false },
        { status: 200, headers: { "Cache-Control": "no-store" } },
      );
    }

    const response = await fetch(
      `https://api.github.com/user/following/${encodeURIComponent(normalizedUsername)}`,
      {
        headers: {
          Accept: "application/vnd.github+json",
          "User-Agent": "GitFlow/1.0",
          Authorization: `Bearer ${token}`,
        },
        cache: "no-store",
      },
    );

    return NextResponse.json(
      { isFollowing: response.ok },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (error) {
    console.error("[GitHubUserAPI] Failed to check following status:", error);
    return NextResponse.json(
      { isFollowing: false },
      { status: 200, headers: { "Cache-Control": "no-store" } },
    );
  }
}
