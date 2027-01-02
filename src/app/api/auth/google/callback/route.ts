import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import {
  SESSION_COOKIE_NAME,
  signSession,
} from "@/lib/auth";
import {
  buildRedirectUri,
  exchangeCodeForProfile,
  getGoogleCredentials,
  OAUTH_STATE_COOKIE,
} from "@/lib/google";

type Audience = "talent" | "company";

function isAudience(value: unknown): value is Audience {
  return value === "company" || value === "talent";
}

function loginPath(audience: Audience) {
  return audience === "company" ? "/perusahaan/login" : "/login";
}

/** Halaman tujuan setelah login Google berhasil. */
function successPath(audience: Audience, mode: string) {
  if (audience === "company") {
    return mode === "register" ? "/perusahaan/buat-lowongan" : "/perusahaan/dashboard";
  }
  return "/profil";
}

export async function GET(request: Request) {
  const url = new URL(request.url);
  const origin = url.origin;
  const code = url.searchParams.get("code");
  const state = url.searchParams.get("state");

  // Ambil konteks OAuth dari cookie (audience/mode + nonce anti-CSRF).
  const rawStateCookie = request.headers
    .get("cookie")
    ?.split(";")
    .map((part) => part.trim())
    .find((part) => part.startsWith(`${OAUTH_STATE_COOKIE}=`))
    ?.slice(OAUTH_STATE_COOKIE.length + 1);

  let audience: Audience = "talent";
  let mode = "login";
  let nonce = "";
  if (rawStateCookie) {
    try {
      const parsed = JSON.parse(decodeURIComponent(rawStateCookie)) as {
        nonce?: string;
        audience?: unknown;
        mode?: unknown;
      };
      if (typeof parsed.nonce === "string") nonce = parsed.nonce;
      if (isAudience(parsed.audience)) audience = parsed.audience;
      if (parsed.mode === "register") mode = "register";
    } catch {
      // cookie rusak -> abaikan
    }
  }

  const fail = (reason: string) => {
    const response = NextResponse.redirect(
      new URL(`${loginPath(audience)}?error=${reason}`, origin)
    );
    response.cookies.delete(OAUTH_STATE_COOKIE);
    return response;
  };

  // Google mengirim error=access_denied bila pengguna membatalkan.
  if (url.searchParams.get("error")) return fail("google_denied");
  if (!code || !state) return fail("google_failed");
  if (!nonce || state !== nonce) return fail("google_state");

  const credentials = getGoogleCredentials();
  if (!credentials) return fail("google_config");

  try {
    const profile = await exchangeCodeForProfile({
      code,
      clientId: credentials.clientId,
      clientSecret: credentials.clientSecret,
      redirectUri: buildRedirectUri(origin),
    });
    if (!profile) return fail("google_failed");
    if (!profile.emailVerified) return fail("google_unverified");

    const email = profile.email.toLowerCase();
    const existing = await prisma.user.findUnique({ where: { email } });

    let userId: string;
    if (existing) {
      // Akun perusahaan hanya untuk role COMPANY (konsisten dgn login biasa).
      if (audience === "company" && existing.role !== "COMPANY") {
        return fail("google_role");
      }
      userId = existing.id;
    } else {
      // Buat akun baru; password acak karena login memakai Google.
      const passwordHash = await bcrypt.hash(crypto.randomUUID(), 10);
      const created = await prisma.user.create({
        data: {
          name: profile.name,
          email,
          passwordHash,
          role: audience === "company" ? "COMPANY" : "TALENT",
        },
      });
      userId = created.id;
    }

    const token = await signSession({ userId, email });
    const response = NextResponse.redirect(
      new URL(successPath(audience, mode), origin)
    );

    // Set sesi langsung pada respons redirect (andalan, terlepas dari cookies()).
    response.cookies.set(SESSION_COOKIE_NAME, token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });
    response.cookies.delete(OAUTH_STATE_COOKIE);

    return response;
  } catch (error) {
    console.error("[auth/google/callback]", error);
    return fail("google_failed");
  }
}
