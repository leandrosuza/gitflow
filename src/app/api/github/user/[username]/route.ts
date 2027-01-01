import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { getUserGitHubToken } from "@/lib/db/queries";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ username: string }> }
) {
  const { username } = await params;

  try {
    // Try to use authenticated request if user has token
    const user = await getCurrentUser();
    const token = user ? await getUserGitHubToken(user.id) : null;

    const headers: HeadersInit = {
      Accept: "application/vnd.github+json",
      "User-Agent": "GitFlow/1.0",
    };

    if (token) {
      headers["Authorization"] = `Bearer ${token}`;
      console.log("[GitHubUserAPI] Using authenticated request for:", username);
    } else {
      console.log("[GitHubUserAPI] Using public API for:", username);
    }

    const response = await fetch(`https://api.github.com/users/${username}`, {
      headers,
      cache: "no-store",
    });

    if (!response.ok) {
      console.error("[GitHubUserAPI] GitHub API error:", response.status);
      return NextResponse.json(
        { error: "Failed to fetch GitHub user" },
        { status: response.status }
      );
    }

    const data = await response.json();
    console.log("[GitHubUserAPI] GitHub data received for", username, ":", {
      followers: data.followers,
      following: data.following,
      public_repos: data.public_repos,
    });
    return NextResponse.json(data);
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
  const { username } = await params;

  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ isFollowing: false }, { status: 200 });
    }

    const token = await getUserGitHubToken(user.id);
    if (!token) {
      return NextResponse.json({ isFollowing: false }, { status: 200 });
    }

    const response = await fetch(`https://api.github.com/user/following/${username}`, {
      headers: {
        Accept: "application/vnd.github+json",
        "User-Agent": "GitFlow/1.0",
        Authorization: `Bearer ${token}`,
      },
      cache: "no-store",
    });

    const isFollowing = response.ok;
    console.log("[GitHubUserAPI] Following status for", username, ":", isFollowing);
    return NextResponse.json({ isFollowing });
  } catch (error) {
    console.error("[GitHubUserAPI] Failed to check following status:", error);
    return NextResponse.json({ isFollowing: false }, { status: 200 });
  }
}
