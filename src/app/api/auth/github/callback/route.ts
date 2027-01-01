import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { createSession } from "@/lib/auth";
import { upsertUserFromGitHub } from "@/lib/db/queries";

const STATE_COOKIE = "GITFLOW_oauth_state";

function getOrigin(request: Request) {
  const url = new URL(request.url);
  const proto = request.headers.get("x-forwarded-proto")?.split(",")[0]?.trim();
  const host = request.headers.get("x-forwarded-host") ?? request.headers.get("host");
  if (proto && host) return `${proto}://${host}`;
  return url.origin;
}

function failRedirect(origin: string, reason: string) {
  const url = new URL("/login", origin);
  url.searchParams.set("error", reason);
  return NextResponse.redirect(url);
}

interface GitHubUser {
  id: number;
  login: string;
  name: string | null;
  email: string | null;
  avatar_url: string | null;
  bio: string | null;
  location: string | null;
  company: string | null;
  blog: string | null;
  hireable: boolean | null;
  twitter_username: string | null;
  public_repos: number;
  followers: number;
  following: number;
  html_url: string;
  updated_at: string;
}

interface GitHubEmail {
  email: string;
  primary: boolean;
  verified: boolean;
}

export async function GET(request: Request) {
  const origin = getOrigin(request);
  const { searchParams } = new URL(request.url);
  const code = searchParams.get("code");
  const state = searchParams.get("state");

  const store = await cookies();
  const expectedState = store.get(STATE_COOKIE)?.value;
  store.delete(STATE_COOKIE);

  if (!code || !state || !expectedState || state !== expectedState) {
    return failRedirect(origin, "invalid_state");
  }

  const clientId = process.env.GITHUB_CLIENT_ID;
  const clientSecret = process.env.GITHUB_CLIENT_SECRET;
  if (!clientId || !clientSecret) {
    return failRedirect(origin, "oauth_not_configured");
  }

  const redirectUri = `${origin}/api/auth/github/callback`;

  const tokenResponse = await fetch(
    "https://github.com/login/oauth/access_token",
    {
      method: "POST",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        client_id: clientId,
        client_secret: clientSecret,
        code,
        redirect_uri: redirectUri,
      }),
    },
  );
  const tokenData = (await tokenResponse.json()) as {
    access_token?: string;
    error?: string;
  };
  if (!tokenData.access_token) {
    return failRedirect(origin, "token_exchange_failed");
  }

  const githubHeaders = {
    Authorization: `Bearer ${tokenData.access_token}`,
    Accept: "application/vnd.github+json",
    "User-Agent": "gitflow",
  };

  const [ghUserRes, ghEmailsRes] = await Promise.all([
    fetch("https://api.github.com/user", { headers: githubHeaders }),
    fetch("https://api.github.com/user/emails", { headers: githubHeaders }),
  ]);

  if (!ghUserRes.ok) {
    return failRedirect(origin, "github_api_failed");
  }

  const ghUser = (await ghUserRes.json()) as GitHubUser;
  const ghEmails = ghEmailsRes.ok
    ? ((await ghEmailsRes.json()) as GitHubEmail[])
    : [];
  const email =
    ghEmails.find((e) => e.primary && e.verified)?.email ??
    ghEmails.find((e) => e.verified)?.email ??
    ghUser.email;

  const githubId = String(ghUser.id);

  console.log("GitHub user data:", {
    login: ghUser.login,
    followers: ghUser.followers,
    following: ghUser.following,
    public_repos: ghUser.public_repos,
  });

  const user = await upsertUserFromGitHub({
    githubId,
    username: ghUser.login,
    name: ghUser.name ?? ghUser.login,
    email: email ?? "",
    avatar: ghUser.avatar_url,
    bio: ghUser.bio,
    location: ghUser.location,
    company: ghUser.company,
    website: ghUser.blog,
    twitterUsername: ghUser.twitter_username,
    openToWork: ghUser.hireable ?? false,
    githubAccessToken: tokenData.access_token,
    githubUsername: ghUser.login,
    githubUrl: ghUser.html_url,
    githubPublicRepos: ghUser.public_repos,
    githubFollowers: ghUser.followers,
    githubFollowing: ghUser.following,
    githubUpdatedAt: new Date(ghUser.updated_at),
  });

  console.log("User upserted:", {
    id: user.id,
    githubFollowers: user.githubFollowers,
    githubFollowing: user.githubFollowing,
    githubPublicRepos: user.githubPublicRepos,
  });

  await createSession(user.id);

  return NextResponse.redirect(new URL("/feed", origin));
}
