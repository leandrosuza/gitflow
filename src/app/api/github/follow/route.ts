import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { getUserGitHubToken } from "@/lib/db/queries";

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
  }

  const body = await request.json();
  const { githubUsername } = body;

  if (!githubUsername) {
    return NextResponse.json({ error: "githubUsername is required" }, { status: 400 });
  }

  const token = await getUserGitHubToken(user.id);
  if (!token) {
    return NextResponse.json({ error: "No GitHub token found" }, { status: 400 });
  }

  try {
    const response = await fetch(`https://api.github.com/user/following/${githubUsername}`, {
      method: "PUT",
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: "application/vnd.github+json",
        "X-GitHub-Api-Version": "2022-11-28",
      },
    });

    if (response.ok || response.status === 204) {
      return NextResponse.json({ success: true });
    } else {
      const errorText = await response.text();
      console.error("GitHub follow failed:", response.status, errorText);
      return NextResponse.json({ error: "Failed to follow on GitHub" }, { status: response.status });
    }
  } catch (error) {
    console.error("Failed to follow on GitHub:", error);
    return NextResponse.json({ error: "Failed to follow on GitHub" }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
  }

  const body = await request.json();
  const { githubUsername } = body;

  if (!githubUsername) {
    return NextResponse.json({ error: "githubUsername is required" }, { status: 400 });
  }

  const token = await getUserGitHubToken(user.id);
  if (!token) {
    return NextResponse.json({ error: "No GitHub token found" }, { status: 400 });
  }

  try {
    const response = await fetch(`https://api.github.com/user/following/${githubUsername}`, {
      method: "DELETE",
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: "application/vnd.github+json",
        "X-GitHub-Api-Version": "2022-11-28",
      },
    });

    if (response.ok || response.status === 204) {
      return NextResponse.json({ success: true });
    } else {
      const errorText = await response.text();
      console.error("GitHub unfollow failed:", response.status, errorText);
      return NextResponse.json({ error: "Failed to unfollow on GitHub" }, { status: response.status });
    }
  } catch (error) {
    console.error("Failed to unfollow on GitHub:", error);
    return NextResponse.json({ error: "Failed to unfollow on GitHub" }, { status: 500 });
  }
}
