import { NextRequest, NextResponse } from "next/server";
import { createSession } from "@/lib/auth";
import { upsertUserFromGitHub } from "@/lib/db/queries";
import {
  STATE_COOKIE_NAME,
  consumeOAuthState,
  getGitHubRedirectUri,
  getOAuthStateCookieOptions,
  isHttpsAppUrl,
  renderOAuthCallbackHtml,
} from "@/lib/oauth";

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

function isSecureRequest(request: NextRequest): boolean {
  if (isHttpsAppUrl()) return true;
  const proto = request.headers.get("x-forwarded-proto")?.split(",")[0]?.trim().toLowerCase();
  return proto === "https";
}

function callbackResponse(
  success: boolean,
  isSecure: boolean,
  options?: { status?: number; errorMessage?: string },
) {
  const response = new NextResponse(
    renderOAuthCallbackHtml(success, options?.errorMessage),
    {
      status: options?.status ?? (success ? 200 : 400),
      headers: {
        "Content-Type": "text/html; charset=utf-8",
        "Cache-Control": "no-store",
      },
    },
  );

  response.cookies.set(
    STATE_COOKIE_NAME,
    "",
    getOAuthStateCookieOptions(0, isSecure),
  );

  return response;
}

export async function GET(request: NextRequest) {
  const isSecure = isSecureRequest(request);
  const { searchParams } = request.nextUrl;

  const providerError = searchParams.get("error");
  if (providerError) {
    const description =
      searchParams.get("error_description") ||
      (providerError === "access_denied"
        ? "GitHub authorization was cancelled."
        : "GitHub returned an authentication error.");
    return callbackResponse(false, isSecure, {
      status: 400,
      errorMessage: description,
    });
  }

  const code = searchParams.get("code");
  const state = searchParams.get("state");
  const nonceCookie = request.cookies.get(STATE_COOKIE_NAME)?.value;

  if (!code || !consumeOAuthState(state, nonceCookie)) {
    return callbackResponse(false, isSecure, {
      status: 400,
      errorMessage:
        "Invalid or expired OAuth state. Please allow third-party cookies and try signing in again.",
    });
  }

  const clientId = process.env["GITHUB_CLIENT_ID"];
  const clientSecret = process.env["GITHUB_CLIENT_SECRET"];
  if (!clientId || !clientSecret) {
    return callbackResponse(false, isSecure, {
      status: 500,
      errorMessage: "GitHub OAuth credentials are not configured on the server.",
    });
  }

  const redirectUri = getGitHubRedirectUri();

  try {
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

    if (!tokenResponse.ok) {
      return callbackResponse(false, isSecure, {
        status: 500,
        errorMessage: "Failed to exchange authorization code with GitHub.",
      });
    }

    const tokenData = (await tokenResponse.json()) as {
      access_token?: string;
      error?: string;
      error_description?: string;
    };

    if (!tokenData.access_token) {
      return callbackResponse(false, isSecure, {
        status: 400,
        errorMessage:
          tokenData.error_description ||
          "GitHub did not return an access token. Check your callback URL and credentials.",
      });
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
      return callbackResponse(false, isSecure, {
        status: 500,
        errorMessage: "Failed to load your profile from GitHub.",
      });
    }

    const ghUser = (await ghUserRes.json()) as GitHubUser;
    const ghEmails = ghEmailsRes.ok
      ? ((await ghEmailsRes.json()) as GitHubEmail[])
      : [];
    const verifiedEmail =
      Array.isArray(ghEmails)
        ? (ghEmails.find((e) => e.primary && e.verified)?.email ??
          ghEmails.find((e) => e.verified)?.email ??
          ghUser.email)
        : ghUser.email;

    const updatedAt = new Date(ghUser.updated_at);
    const user = await upsertUserFromGitHub({
      githubId: String(ghUser.id),
      username: ghUser.login,
      name: ghUser.name ?? ghUser.login,
      email: verifiedEmail ?? "",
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
      githubUpdatedAt: Number.isNaN(updatedAt.getTime()) ? new Date() : updatedAt,
    });

    await createSession(user.id);

    return callbackResponse(true, isSecure, { status: 200 });
  } catch (error) {
    console.error("GitHub OAuth callback error:", error);
    return callbackResponse(false, isSecure, {
      status: 500,
      errorMessage: "An unexpected error occurred while signing in with GitHub.",
    });
  }
}
