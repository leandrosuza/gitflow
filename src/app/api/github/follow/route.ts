import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { getUserGitHubToken } from "@/lib/db/queries";
import { isValidGitHubSegment } from "@/lib/github-api";
import { isAllowedRequestOrigin } from "@/lib/oauth";

async function handleFollowMutation(request: Request, method: "PUT" | "DELETE") {
  if (!isAllowedRequestOrigin(request.headers.get("origin"), request)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
  }

  let body: { githubUsername?: unknown };
  try {
    body = (await request.json()) as { githubUsername?: unknown };
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload" }, { status: 400 });
  }

  const githubUsername =
    typeof body.githubUsername === "string" ? body.githubUsername.trim() : "";

  if (!isValidGitHubSegment(githubUsername)) {
    return NextResponse.json({ error: "Invalid githubUsername" }, { status: 400 });
  }

  const token = await getUserGitHubToken(user.id);
  if (!token) {
    return NextResponse.json({ error: "No GitHub token found" }, { status: 400 });
  }

  try {
    const response = await fetch(
      `https://api.github.com/user/following/${encodeURIComponent(githubUsername)}`,
      {
        method,
        headers: {
          Authorization: `Bearer ${token}`,
          Accept: "application/vnd.github+json",
          "X-GitHub-Api-Version": "2022-11-28",
        },
        cache: "no-store",
      },
    );

    if (response.ok || response.status === 204) {
      return NextResponse.json(
        { success: true },
        { headers: { "Cache-Control": "no-store" } },
      );
    }

    const action = method === "PUT" ? "follow" : "unfollow";
    const errorText = await response.text();
    console.error(`GitHub ${action} failed:`, response.status, errorText);
    return NextResponse.json(
      { error: `Failed to ${action} on GitHub` },
      { status: response.status },
    );
  } catch (error) {
    const action = method === "PUT" ? "follow" : "unfollow";
    console.error(`Failed to ${action} on GitHub:`, error);
    return NextResponse.json(
      { error: `Failed to ${action} on GitHub` },
      { status: 500 },
    );
  }
}

export async function POST(request: Request) {
  return handleFollowMutation(request, "PUT");
}

export async function DELETE(request: Request) {
  return handleFollowMutation(request, "DELETE");
}
