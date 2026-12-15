"use server";

import { redirect } from "next/navigation";
import { createSession, destroySession } from "@/lib/auth";

export async function signIn() {
  // Mock: any credentials are accepted. Will be replaced by GitHub OAuth/API auth.
  await createSession();
  redirect("/feed");
}

export async function signUp() {
  // Mock: registration succeeds for any input. Will be replaced by GitHub API.
  await createSession();
  redirect("/feed");
}

export async function signOut() {
  await destroySession();
  redirect("/login");
}
