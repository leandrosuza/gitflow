import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { getUserGitHubToken } from "@/lib/db/queries";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ username: string }> }
) {
  const { username } = await params;

  try {
    const user = await getCurrentUser();
    const token = user ? await getUserGitHubToken(user.id) : null;

    const headers: HeadersInit = {
      Accept: "application/vnd.github+json",
      "User-Agent": "GitFlow/1.0",
    };

    if (token) {
      headers["Authorization"] = `Bearer ${token}`;
    }

    const response = await fetch(`https://api.github.com/users/${username}/orgs`, {
      headers,
      cache: "no-store",
    });

    if (!response.ok) {
      console.error("GitHub API error:", response.status);
      return NextResponse.json(
        { error: "Failed to fetch GitHub organizations" },
        { status: response.status }
      );
    }

    const data = await response.json();
    return NextResponse.json(data);
  } catch (error) {
    console.error("Failed to fetch GitHub organizations:", error);
    return NextResponse.json(
      { error: "Failed to fetch GitHub organizations" },
      { status: 500 }
    );
  }
}
