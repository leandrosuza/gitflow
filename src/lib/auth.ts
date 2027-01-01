import { headers } from "next/headers";

const SESSION_COOKIE = "GITFLOW_session";
const SESSION_MAX_AGE = 60 * 60 * 24 * 7;

async function isSecureRequest() {
  const headerList = await headers();
  const proto = headerList.get("x-forwarded-proto")?.split(",")[0]?.trim().toLowerCase();
  return proto === "https";
}

export async function createSession() {
  const { cookies } = await import("next/headers");
  const store = await cookies();
  const isSecure = await isSecureRequest();

  store.set(SESSION_COOKIE, crypto.randomUUID(), {
    httpOnly: true,
    sameSite: isSecure ? "none" : "lax",
    secure: isSecure,
    partitioned: isSecure,
    maxAge: SESSION_MAX_AGE,
    path: "/",
  });
}

export async function destroySession() {
  const { cookies } = await import("next/headers");
  const store = await cookies();
  const isSecure = await isSecureRequest();

  store.set(SESSION_COOKIE, "", {
    httpOnly: true,
    sameSite: isSecure ? "none" : "lax",
    secure: isSecure,
    partitioned: isSecure,
    maxAge: 0,
    path: "/",
  });
}

export async function getSession() {
  const { cookies } = await import("next/headers");
  const store = await cookies();
  return store.get(SESSION_COOKIE)?.value ?? null;
}
