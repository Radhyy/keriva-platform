import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma, withDbRetry } from "@/lib/prisma";
import { setSessionCookie, signSession } from "@/lib/auth";

/** Login akun perusahaan (hanya role COMPANY). */
export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Permintaan tidak valid." },
      { status: 400 }
    );
  }

  const { email, password } = (body ?? {}) as Record<string, unknown>;
  const emailValue =
    typeof email === "string" ? email.trim().toLowerCase() : "";
  const passwordValue = typeof password === "string" ? password : "";

  if (!emailValue || !passwordValue) {
    return NextResponse.json(
      { error: "Email dan password wajib diisi." },
      { status: 400 }
    );
  }

  try {
    const user = await withDbRetry(() =>
      prisma.user.findUnique({
        where: { email: emailValue },
      })
    );
    if (!user || user.role !== "COMPANY") {
      return NextResponse.json(
        { error: "Email atau password salah." },
        { status: 401 }
      );
    }

    const isValid = await bcrypt.compare(passwordValue, user.passwordHash);
    if (!isValid) {
      return NextResponse.json(
        { error: "Email atau password salah." },
        { status: 401 }
      );
    }

    const token = await signSession({ userId: user.id, email: user.email });
    await setSessionCookie(token);

    return NextResponse.json({
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    console.error("[auth/company/login]", error);
    return NextResponse.json(
      { error: "Terjadi kesalahan pada server. Coba lagi." },
      { status: 500 }
    );
  }
}
