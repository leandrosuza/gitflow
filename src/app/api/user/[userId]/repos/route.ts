import { NextResponse } from "next/server";
import { getUserGitHubRepos } from "@/lib/github-api";
import { getUserById } from "@/lib/db/queries";
import { getCurrentUser } from "@/lib/auth";

export async function GET(
  request: Request,
  context: { params: Promise<{ userId: string }> }
) {
  const currentUser = await getCurrentUser();
  if (!currentUser) {
    return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const parsedLimit = Number.parseInt(searchParams.get("limit") || "30", 10);
  const parsedOffset = Number.parseInt(searchParams.get("offset") || "0", 10);
  const limit = Number.isFinite(parsedLimit)
    ? Math.min(Math.max(parsedLimit, 1), 100)
    : 30;
  const offset = Number.isFinite(parsedOffset) ? Math.max(parsedOffset, 0) : 0;
  const params = await context.params;

  try {
    const targetUser = await getUserById(params.userId);
    if (!targetUser?.githubUsername) {
      return NextResponse.json({ error: "User not found or no GitHub username" }, { status: 404 });
    }

    const page = Math.floor(offset / limit) + 1;
    const repos = await getUserGitHubRepos(currentUser.id, {
      per_page: limit,
      page,
      sort: "updated",
    });

    return NextResponse.json(repos, {
      headers: { "Cache-Control": "no-store" },
    });
  } catch (error) {
    console.error("Failed to fetch repos:", error);
    return NextResponse.json({ error: "Failed to fetch repos" }, { status: 500 });
  }
}
