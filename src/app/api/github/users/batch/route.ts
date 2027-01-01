import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { getUserGitHubToken } from "@/lib/db/queries";

export async function POST(request: Request) {
  try {
    const { usernames } = await request.json();

    if (!Array.isArray(usernames) || usernames.length === 0) {
      return NextResponse.json({ error: "Invalid usernames" }, { status: 400 });
    }

    const user = await getCurrentUser();
    const token = user ? await getUserGitHubToken(user.id) : null;

    const headers: HeadersInit = {
      Accept: "application/vnd.github+json",
      "User-Agent": "GitFlow/1.0",
    };

    if (token) {
      headers["Authorization"] = `Bearer ${token}`;
    }

    // Fetch all users in parallel
    const promises = usernames.map((username: string) =>
      fetch(`https://api.github.com/users/${username}`, {
        headers,
        cache: "no-store",
      })
        .then(res => res.json())
        .catch(err => ({ error: "Failed to fetch", username }))
    );

    const results = await Promise.all(promises);

    // Convert to map for easy lookup
    const userMap: Record<string, { followers: number; following: number; repos: number }> = {};
    results.forEach((data, index) => {
      if (data && !data.error) {
        userMap[usernames[index]] = {
          followers: data.followers,
          following: data.following,
          repos: data.public_repos,
        };
      }
    });

    return NextResponse.json(userMap);
  } catch (error) {
    console.error("Failed to fetch batch GitHub users:", error);
    return NextResponse.json({ error: "Failed to fetch GitHub users" }, { status: 500 });
  }
}
