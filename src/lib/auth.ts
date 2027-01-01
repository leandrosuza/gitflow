import { cookies } from "next/headers";
import { createSession as createSessionQuery, deleteSessionByToken, getUserBySessionToken } from "@/lib/db/queries";

import { isHttpsAppUrl } from "@/lib/oauth";

const SESSION_COOKIE = "GITFLOW_session";
const SESSION_MAX_AGE = 60 * 60 * 24 * 7;

async function isSecureRequest() {
  if (isHttpsAppUrl()) return true;
  const { headers } = await import("next/headers");
  const headerList = await headers();
  const proto = headerList.get("x-forwarded-proto")?.split(",")[0]?.trim().toLowerCase();
  return proto === "https";
}

function sessionCookieOptions(maxAge: number, isSecure: boolean) {
  return {
    httpOnly: true,
    sameSite: (isSecure ? "none" : "lax") as "none" | "lax",
    secure: isSecure,
    maxAge,
    path: "/",
  };
}

export async function createSession(userId: string) {
  const token = crypto.randomUUID();
  const expiresAt = new Date(Date.now() + SESSION_MAX_AGE * 1000);

  await createSessionQuery(userId, token, expiresAt);

  const store = await cookies();
  const isSecure = await isSecureRequest();
  store.set(SESSION_COOKIE, token, sessionCookieOptions(SESSION_MAX_AGE, isSecure));
}

export async function destroySession() {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE)?.value;

  if (token) {
    await deleteSessionByToken(token);
  }

  const isSecure = await isSecureRequest();
  store.set(SESSION_COOKIE, "", sessionCookieOptions(0, isSecure));
}

export async function getSession() {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE)?.value;
  if (!token) return null;

  const row = await getUserBySessionToken(token);
  if (!row) return null;

  const now = new Date();
  if (row.session.expiresAt <= now) {
    await deleteSessionByToken(token);
    return null;
  }

  return row;
}

export async function getCurrentUser() {
  const session = await getSession();
  return session?.user ?? null;
}
