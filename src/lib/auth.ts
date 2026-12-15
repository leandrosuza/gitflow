import { headers } from "next/headers";

const SESSION_COOKIE = "GITFLOW_session";
const SESSION_MAX_AGE = 60 * 60 * 24 * 7; // 7 days

async function isSecureRequest() {
  const headerList = await headers();
  return headerList.get("x-forwarded-proto") === "https";
}

export async function createSession() {
  const { cookies } = await import("next/headers");
  const store = await cookies();
  const isSecure = await isSecureRequest();

  store.set(SESSION_COOKIE, "mock-session", {
    httpOnly: true,
    sameSite: isSecure ? "none" : "lax",
    secure: isSecure,
    maxAge: SESSION_MAX_AGE,
    path: "/",
  });
}

export async function destroySession() {
  const { cookies } = await import("next/headers");
  const store = await cookies();
  store.delete(SESSION_COOKIE);
}

export async function getSession() {
  const { cookies } = await import("next/headers");
  const store = await cookies();
  return store.get(SESSION_COOKIE)?.value ?? null;
}
