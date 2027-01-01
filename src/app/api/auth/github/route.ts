import { NextResponse } from "next/server";
import { cookies } from "next/headers";

const STATE_COOKIE = "GITFLOW_oauth_state";
const STATE_MAX_AGE = 60 * 10;

function getOrigin(request: Request) {
  const url = new URL(request.url);
  const proto = request.headers.get("x-forwarded-proto")?.split(",")[0]?.trim();
  const host = request.headers.get("x-forwarded-host") ?? request.headers.get("host");
  if (proto && host) return `${proto}://${host}`;
  return url.origin;
}

export async function GET(request: Request) {
  const clientId = process.env.GITHUB_CLIENT_ID;
  if (!clientId) {
    return NextResponse.json(
      { error: "GITHUB_CLIENT_ID is not configured" },
      { status: 500 },
    );
  }

  const origin = getOrigin(request);
  const redirectUri = `${origin}/api/auth/github/callback`;
  const state = crypto.randomUUID();

  const store = await cookies();
  store.set(STATE_COOKIE, state, {
    httpOnly: true,
    sameSite: "lax",
    secure: origin.startsWith("https://"),
    maxAge: STATE_MAX_AGE,
    path: "/",
  });

  const authorizeUrl = new URL("https://github.com/login/oauth/authorize");
  authorizeUrl.searchParams.set("client_id", clientId);
  authorizeUrl.searchParams.set("redirect_uri", redirectUri);

  // Scopes necessários:
  // - read:user: nome, avatar, bio do perfil
  // - user:email: email primário (para criar conta)
  // - user:profile: atualizar perfil no GitHub (PATCH /user)
  // - user:follow: seguir/deixar de seguir usuários no GitHub
  // NOTA: Se precisar buscar repos do usuário, adicionar "repo" e "public_repo"
  // Isso exige aprovação explícita do usuário na tela de autorização GitHub
  authorizeUrl.searchParams.set("scope", "read:user user:email user:profile user:follow");
  authorizeUrl.searchParams.set("state", state);

  return NextResponse.redirect(authorizeUrl);
}
