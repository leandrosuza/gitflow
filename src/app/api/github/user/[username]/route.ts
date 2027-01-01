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
