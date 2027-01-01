import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { updateLocalProfile } from "@/lib/db/queries";
import { GITHUB_LIMITS, validateGitHubField } from "@/lib/constants";
import { updateUserGitHubProfileOnGitHub } from "@/lib/github-api";
import { isAllowedRequestOrigin } from "@/lib/oauth";

export async function PATCH(request: Request) {
  if (!isAllowedRequestOrigin(request.headers.get("origin"))) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
  }

  const body = await request.json();
  const { name, bio, location, website, company, headline, openToWork, workMode, workLocation, twitterUsername, syncToGitHub } = body;

  // Validate GitHub fields
  const bioCheck = validateGitHubField("BIO_MAX_LENGTH", bio || "");
  if (!bioCheck.valid) {
    return NextResponse.json({ error: bioCheck.error }, { status: 400 });
  }

  const nameCheck = validateGitHubField("NAME_MAX_LENGTH", name || "");
  if (!nameCheck.valid) {
    return NextResponse.json({ error: nameCheck.error }, { status: 400 });
  }

  try {
    // Atualiza perfil local
    await updateLocalProfile(user.id, {
      name,
      bio,
      location,
      website,
      company,
      headline,
      openToWork,
      workMode,
      workLocation,
      twitterUsername,
    });

    // Se solicitado, atualiza também no GitHub
    if (syncToGitHub) {
      try {
        await updateUserGitHubProfileOnGitHub(user.id, {
          name,
          bio,
          location,
          company,
          blog: website,
          hireable: openToWork,
        });
      } catch (githubError) {
        console.error("Failed to update GitHub profile:", githubError);
        // Retorna erro específico mas não falha a atualização local
        return NextResponse.json({
          success: true,
          warning: "Profile updated locally but failed to sync with GitHub. You may need to grant additional permissions.",
        }, { status: 207 });
      }
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Failed to update profile:", error);
    return NextResponse.json({ error: "Failed to update profile" }, { status: 500 });
  }
}
