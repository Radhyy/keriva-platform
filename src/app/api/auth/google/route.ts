import { NextResponse } from "next/server";
import {
  buildGoogleAuthUrl,
  buildRedirectUri,
  getGoogleCredentials,
  OAUTH_STATE_COOKIE,
} from "@/lib/google";

type Audience = "talent" | "company";

function loginPath(audience: Audience) {
  return audience === "company" ? "/perusahaan/login" : "/login";
}

/**
 * Memulai alur login Google. Parameter:
 * - audience: "talent" (default) | "company"
 * - mode: "login" (default) | "register"
 */
export async function GET(request: Request) {
  const url = new URL(request.url);
  const audience: Audience =
    url.searchParams.get("audience") === "company" ? "company" : "talent";
  const mode = url.searchParams.get("mode") === "register" ? "register" : "login";

  const credentials = getGoogleCredentials();
  if (!credentials) {
    return NextResponse.redirect(
      new URL(`${loginPath(audience)}?error=google_config`, url.origin)
    );
  }

  const nonce = crypto.randomUUID();
  const redirectUri = buildRedirectUri(url.origin);

  const response = NextResponse.redirect(
    buildGoogleAuthUrl({
      clientId: credentials.clientId,
      redirectUri,
      state: nonce,
    })
  );

  // Simpan state + konteks agar callback tahu audience/mode-nya (anti-CSRF).
  response.cookies.set(OAUTH_STATE_COOKIE, JSON.stringify({ nonce, audience, mode }), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 600,
  });

  return response;
}
