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

    // Fetch orgs for all users in parallel
    const promises = usernames.map((username: string) =>
      fetch(`https://api.github.com/users/${username}/orgs`, {
        headers,
        cache: "no-store",
      })
        .then(res => res.json())
        .then(data => Array.isArray(data) ? data : [])
        .catch(err => [])
    );

    const results = await Promise.all(promises);

    // Convert to map for easy lookup
    const orgsMap: Record<string, number> = {};
    results.forEach((orgs, index) => {
      orgsMap[usernames[index]] = orgs.length;
    });

    return NextResponse.json(orgsMap);
  } catch (error) {
    console.error("Failed to fetch batch orgs:", error);
    return NextResponse.json({ error: "Failed to fetch orgs" }, { status: 500 });
  }
}
