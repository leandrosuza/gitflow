import { NextResponse } from "next/server";
import {
  STATE_COOKIE_MAX_AGE,
  STATE_COOKIE_NAME,
  createOAuthState,
  getGitHubRedirectUri,
  getOAuthStateCookieOptions,
  isHttpsAppUrl,
} from "@/lib/oauth";

const GITHUB_AUTHORIZE_URL = "https://github.com/login/oauth/authorize";
// GitHub's "user" scope grants profile/email/follow access, "public_repo"
// allows starring public repositories, and "admin:org" enables reading org
// memberships and syncing organization profiles via PATCH /orgs/{org}.
const GITHUB_SCOPE = "user public_repo admin:org";

function isSecureRequest(request: Request): boolean {
  if (isHttpsAppUrl()) return true;
  const proto = request.headers.get("x-forwarded-proto")?.split(",")[0]?.trim().toLowerCase();
  return proto === "https";
}

export async function GET(request: Request) {
  const clientId = process.env["GITHUB_CLIENT_ID"];
  if (!clientId) {
    return NextResponse.json(
      { error: "GITHUB_CLIENT_ID is not configured in Settings > Secrets." },
      { status: 500 },
    );
  }

  const { state, nonce } = createOAuthState();
  const redirectUri = getGitHubRedirectUri();

  const authorizeUrl = new URL(GITHUB_AUTHORIZE_URL);
  authorizeUrl.searchParams.set("client_id", clientId);
  authorizeUrl.searchParams.set("redirect_uri", redirectUri);
  authorizeUrl.searchParams.set("scope", GITHUB_SCOPE);
  authorizeUrl.searchParams.set("state", state);

  const reqUrl = new URL(request.url);
  const accept = request.headers.get("accept") ?? "";
  const wantsJson =
    reqUrl.searchParams.get("mode") === "popup" ||
    accept.includes("application/json");

  const response = wantsJson
    ? NextResponse.json({ url: authorizeUrl.toString() })
    : NextResponse.redirect(authorizeUrl);

  response.cookies.set(
    STATE_COOKIE_NAME,
    nonce,
    getOAuthStateCookieOptions(STATE_COOKIE_MAX_AGE, isSecureRequest(request)),
  );
  response.headers.set("Cache-Control", "no-store");

  return response;
}
