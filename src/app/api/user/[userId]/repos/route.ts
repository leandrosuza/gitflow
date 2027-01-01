import { NextResponse } from "next/server";
import { getUserGitHubRepos } from "@/lib/github-api";
import { getUserById } from "@/lib/db/queries";
import { getCurrentUser } from "@/lib/auth";

export async function GET(
  request: Request,
  context: { params: Promise<{ userId: string }> }
) {
  const { searchParams } = new URL(request.url);
  const limit = parseInt(searchParams.get("limit") || "30", 10);
  const offset = parseInt(searchParams.get("offset") || "0", 10);
  const params = await context.params;

  try {
    // Get the target user's GitHub username
    const targetUser = await getUserById(params.userId);
    if (!targetUser?.githubUsername) {
      return NextResponse.json({ error: "User not found or no GitHub username" }, { status: 404 });
    }

    // Get current user for GitHub API access (rate limit per user)
    const currentUser = await getCurrentUser();
    if (!currentUser) {
      return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
    }

    const page = Math.floor(offset / limit) + 1;
    const repos = await getUserGitHubRepos(currentUser.id, {
      per_page: limit,
      page,
      sort: "updated",
    });

    return NextResponse.json(repos);
  } catch (error) {
    console.error("Failed to fetch repos:", error);
    return NextResponse.json({ error: "Failed to fetch repos" }, { status: 500 });
  }
}
