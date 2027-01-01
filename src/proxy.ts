import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

const SESSION_COOKIE = "GITFLOW_session";

export function proxy(request: NextRequest) {
  const hasSession = Boolean(request.cookies.get(SESSION_COOKIE)?.value);

  if (!hasSession) {
    return NextResponse.redirect(new URL("/login", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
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
