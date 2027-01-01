import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

const SESSION_COOKIE = "GITFLOW_session";
const PUBLIC_API_PATHS = new Set([
  "/api/auth/github",
  "/api/auth/github/callback",
  "/api/auth/status",
]);

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (PUBLIC_API_PATHS.has(pathname)) {
    return NextResponse.next();
  }

  const hasSession = Boolean(request.cookies.get(SESSION_COOKIE)?.value);

  if (!hasSession) {
    if (pathname.startsWith("/api/")) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401, headers: { "Cache-Control": "no-store" } },
      );
    }
    return NextResponse.redirect(new URL("/login", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/api/:path*",
    "/feed/:path*",
    "/projects/:path*",
    "/developers/:path*",
    "/tasks/:path*",
    "/jobs/:path*",
    "/teams/:path*",
    "/organizations/:path*",
    "/marketplace/:path*",
    "/profile/:path*",
    "/settings/:path*",
  ],
};
