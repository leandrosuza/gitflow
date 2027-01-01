import crypto from "node:crypto";

const STATE_TTL_MS = 10 * 60 * 1000;
const MAX_PENDING_STATES = 1000;

interface PendingStateEntry {
  nonceHash: string;
  expiresAt: number;
}

const globalStore = globalThis as typeof globalThis & {
  __gitflowOAuthPendingStates?: Map<string, PendingStateEntry>;
};

const pendingStates = (globalStore.__gitflowOAuthPendingStates ??= new Map());

export const STATE_COOKIE_NAME = "GITFLOW_oauth_state_nonce";
export const STATE_COOKIE_PATH = "/api/auth/github/callback";
export const STATE_COOKIE_MAX_AGE = 60 * 10;

export function getAppUrl(): string {
  const raw = process.env["APP_URL"] || "http://localhost:3000";
  return raw.replace(/\/+$/, "");
}

export function getExpectedOrigin(): string {
  return new URL(getAppUrl()).origin;
}

export function isHttpsAppUrl(): boolean {
  return getAppUrl().startsWith("https://");
}

export function isAllowedRequestOrigin(
  originHeader: string | null | undefined,
  request?: Request,
): boolean {
  if (!originHeader) return false;
  if (originHeader === getExpectedOrigin()) return true;

  if (request) {
    try {
      const originUrl = new URL(originHeader);
      const forwardedHost = request.headers
        .get("x-forwarded-host")
        ?.split(",")[0]
        ?.trim();
      const host = forwardedHost || request.headers.get("host")?.trim();
      if (!host) return false;

      const forwardedProto = request.headers
        .get("x-forwarded-proto")
        ?.split(",")[0]
        ?.trim()
        .toLowerCase();
      const proto = forwardedProto || originUrl.protocol.replace(":", "");
      if (proto !== "http" && proto !== "https") return false;

      return originUrl.origin === `${proto}://${host}`;
    } catch {
      return false;
    }
  }

  return false;
}

export function getGitHubRedirectUri(): string {
  return `${getAppUrl()}/api/auth/github/callback`;
}

export function getOAuthStateCookieOptions(maxAge: number, isSecure: boolean) {
  return {
    httpOnly: true,
    sameSite: (isSecure ? "none" : "lax") as "none" | "lax",
    secure: isSecure,
    maxAge,
    path: STATE_COOKIE_PATH,
  };
}

function sha256Hex(value: string): string {
  return crypto.createHash("sha256").update(value, "utf8").digest("hex");
}

export function createOAuthState(): { state: string; nonce: string } {
  const now = Date.now();
  for (const [key, entry] of pendingStates.entries()) {
    if (entry.expiresAt <= now) {
      pendingStates.delete(key);
    }
  }
  while (pendingStates.size >= MAX_PENDING_STATES) {
    const oldestKey = pendingStates.keys().next().value;
    if (!oldestKey) break;
    pendingStates.delete(oldestKey);
  }

  const state = crypto.randomBytes(32).toString("hex");
  const nonce = crypto.randomBytes(32).toString("hex");
  pendingStates.set(state, {
    nonceHash: sha256Hex(nonce),
    expiresAt: now + STATE_TTL_MS,
  });

  return { state, nonce };
}

export function consumeOAuthState(
  incomingState: string | null | undefined,
  cookieNonce: string | null | undefined,
): boolean {
  if (!incomingState || !cookieNonce) return false;
  const entry = pendingStates.get(incomingState);
  if (!entry) return false;

  pendingStates.delete(incomingState);
  if (entry.expiresAt <= Date.now()) return false;

  const expectedBuf = Buffer.from(entry.nonceHash, "utf8");
  const actualBuf = Buffer.from(sha256Hex(cookieNonce), "utf8");
  return (
    expectedBuf.length === actualBuf.length &&
    crypto.timingSafeEqual(expectedBuf, actualBuf)
  );
}

export function renderOAuthCallbackHtml(
  success: boolean,
  errorMessage?: string,
): string {
  const payload = success
    ? { type: "OAUTH_AUTH_SUCCESS" }
    : {
        type: "OAUTH_AUTH_ERROR",
        error: errorMessage || "GitHub authentication failed. Please try again.",
      };
  const safeJson = JSON.stringify(payload).replace(/</g, "\\u003c");
  const fallbackPath = success ? "/feed" : "/login";
  const statusText = success
    ? "Authentication successful. This window should close automatically."
    : "Authentication failed. You can close this window and try again.";

  return `<!doctype html>
<html>
  <head>
    <meta charset="utf-8" />
    <title>GitHub Authentication</title>
  </head>
  <body>
    <script>
      (function () {
        var msg = ${safeJson};
        if (window.opener) {
          window.opener.postMessage(msg, window.location.origin);
          window.close();
        } else {
          window.location.href = ${JSON.stringify(fallbackPath)};
        }
      })();
    </script>
    <p>${statusText}</p>
  </body>
</html>`;
}
