"use server";

import { redirect } from "next/navigation";
import { createSession, destroySession } from "@/lib/auth";

export async function signIn() {
  await createSession();
  redirect("/feed");
}

export async function signUp() {
  await createSession();
  redirect("/feed");
}

export async function signOut() {
  await destroySession();
  redirect("/login");
}
