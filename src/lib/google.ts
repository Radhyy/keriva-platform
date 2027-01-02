/**
 * Helper Google OAuth 2.0 (Authorization Code Flow) untuk login/register Keriva.
 * Client ID & Secret dibaca dari env GOOGLE_CLIENT_ID / GOOGLE_CLIENT_SECRET.
 */

const GOOGLE_AUTH_ENDPOINT = "https://accounts.google.com/o/oauth2/v2/auth";
const GOOGLE_TOKEN_ENDPOINT = "https://oauth2.googleapis.com/token";
const GOOGLE_USERINFO_ENDPOINT = "https://www.googleapis.com/oauth2/v3/userinfo";

/** Nama cookie untuk menyimpan state OAuth (anti-CSRF). */
export const OAUTH_STATE_COOKIE = "keriva_oauth";

export type GoogleProfile = {
  sub: string;
  email: string;
  emailVerified: boolean;
  name: string;
  picture: string | null;
};

/** Mengambil kredensial Google dari env; null bila belum diset. */
export function getGoogleCredentials() {
  const clientId = process.env.GOOGLE_CLIENT_ID?.trim();
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET?.trim();
  if (!clientId || !clientSecret) return null;
  return { clientId, clientSecret };
}

/** URL callback yang harus terdaftar di Google Cloud Console. */
export function buildRedirectUri(origin: string) {
  return `${origin.replace(/\/+$/, "")}/api/auth/google/callback`;
}

/** Menyusun URL consent screen Google. */
export function buildGoogleAuthUrl(params: {
  clientId: string;
  redirectUri: string;
  state: string;
}) {
  const url = new URL(GOOGLE_AUTH_ENDPOINT);
  url.searchParams.set("client_id", params.clientId);
  url.searchParams.set("redirect_uri", params.redirectUri);
  url.searchParams.set("response_type", "code");
  url.searchParams.set("scope", "openid email profile");
  url.searchParams.set("state", params.state);
  url.searchParams.set("prompt", "select_account");
  return url.toString();
}

/** Menukar authorization code menjadi profil pengguna Google. */
export async function exchangeCodeForProfile(params: {
  code: string;
  clientId: string;
  clientSecret: string;
  redirectUri: string;
}): Promise<GoogleProfile | null> {
  const tokenResponse = await fetch(GOOGLE_TOKEN_ENDPOINT, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      code: params.code,
      client_id: params.clientId,
      client_secret: params.clientSecret,
      redirect_uri: params.redirectUri,
      grant_type: "authorization_code",
    }),
  });

  if (!tokenResponse.ok) return null;

  const tokens = (await tokenResponse.json().catch(() => null)) as {
    access_token?: string;
  } | null;
  const accessToken = tokens?.access_token;
  if (!accessToken) return null;

  const infoResponse = await fetch(GOOGLE_USERINFO_ENDPOINT, {
    headers: { Authorization: `Bearer ${accessToken}` },
  });
  if (!infoResponse.ok) return null;

  const info = (await infoResponse.json().catch(() => null)) as {
    sub?: string;
    email?: string;
    email_verified?: boolean;
    name?: string;
    picture?: string;
  } | null;

  const email = typeof info?.email === "string" ? info.email.trim() : "";
  if (!email) return null;

  return {
    sub: info?.sub ? String(info.sub) : "",
    email,
    emailVerified: info?.email_verified === true,
    name:
      typeof info?.name === "string" && info.name.trim()
        ? info.name.trim()
        : email.split("@")[0],
    picture: typeof info?.picture === "string" ? info.picture : null,
  };
}
