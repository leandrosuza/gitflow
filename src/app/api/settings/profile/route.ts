import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { updateLocalProfile } from "@/lib/db/queries";
import { validateGitHubField } from "@/lib/constants";
import { isAllowedRequestOrigin } from "@/lib/oauth";
import { syncGitHubProfile, updateUserProfileOnGitHub } from "@/lib/github-api";
import { safeExternalUrl } from "@/lib/utils";

export async function PATCH(request: Request) {
  if (!isAllowedRequestOrigin(request.headers.get("origin"), request)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
  }

  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload" }, { status: 400 });
  }

  const name = typeof body.name === "string" ? body.name.trim() : "";
  const bio = typeof body.bio === "string" ? body.bio.trim() : null;
  const location = typeof body.location === "string" ? body.location : null;
  const rawWebsite = typeof body.website === "string" ? body.website.trim() : "";
  const company = typeof body.company === "string" ? body.company : null;
  const headline = typeof body.headline === "string" ? body.headline : null;
  const openToWork = Boolean(body.openToWork);
  const workMode = typeof body.workMode === "string" ? body.workMode : null;
  const workLocation = typeof body.workLocation === "string" ? body.workLocation : null;
  const twitterUsername =
    typeof body.twitterUsername === "string" ? body.twitterUsername : null;

  // Validate GitHub fields
  const nameCheck = validateGitHubField("NAME_MAX_LENGTH", name);
  if (!nameCheck.valid) {
    return NextResponse.json({ error: nameCheck.error }, { status: 400 });
  }

  const bioCheck = validateGitHubField("BIO_MAX_LENGTH", bio || "");
  if (!bioCheck.valid) {
    return NextResponse.json({ error: bioCheck.error }, { status: 400 });
  }

  const cleanWebsite = safeExternalUrl(rawWebsite);
  if (rawWebsite && !cleanWebsite) {
    return NextResponse.json(
      { error: "Website must be a valid http:// or https:// URL." },
      { status: 400 },
    );
  }

  try {
    // Atualiza perfil no GitHub (obrigatório para bio)
    try {
      await updateUserProfileOnGitHub(user.id, {
        name,
        bio,
        location,
        company,
        website: cleanWebsite,
        twitterUsername,
      });
    } catch (syncError) {
      console.error("Failed to sync with GitHub:", syncError);
      return NextResponse.json({ error: "Failed to sync with GitHub" }, { status: 500 });
    }

    // Atualiza perfil local (sem bio - bio vem do GitHub)
    await updateLocalProfile(user.id, {
      name,
      location,
      website: cleanWebsite,
      company,
      headline,
      openToWork,
      workMode,
      workLocation,
      twitterUsername,
    });

    return NextResponse.json(
      { success: true },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (error) {
    console.error("Failed to update profile:", error);
    return NextResponse.json({ error: "Failed to update profile" }, { status: 500 });
  }
}
