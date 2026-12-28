import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { setSessionCookie, signSession } from "@/lib/auth";

/** Registrasi akun perusahaan (role COMPANY). */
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

  const { name, picName, email, password } = (body ?? {}) as Record<
    string,
    unknown
  >;
  const nameValue = typeof name === "string" ? name.trim() : "";
  const picValue = typeof picName === "string" ? picName.trim() : "";
  const emailValue =
    typeof email === "string" ? email.trim().toLowerCase() : "";
  const passwordValue = typeof password === "string" ? password : "";

  if (!nameValue || !emailValue || !passwordValue) {
    return NextResponse.json(
      { error: "Nama perusahaan, email, dan password wajib diisi." },
      { status: 400 }
    );
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailValue)) {
    return NextResponse.json(
      { error: "Format email tidak valid." },
      { status: 400 }
    );
  }
  if (passwordValue.length < 8) {
    return NextResponse.json(
      { error: "Password minimal 8 karakter." },
      { status: 400 }
    );
  }

  try {
    const existing = await prisma.user.findUnique({
      where: { email: emailValue },
    });
    if (existing) {
      return NextResponse.json(
        { error: "Email sudah terdaftar. Silakan masuk." },
        { status: 409 }
      );
    }

    const passwordHash = await bcrypt.hash(passwordValue, 10);
    const user = await prisma.user.create({
      data: {
        name: nameValue,
        email: emailValue,
        passwordHash,
        role: "COMPANY",
        picName: picValue || null,
      },
    });

    const token = await signSession({ userId: user.id, email: user.email });
    await setSessionCookie(token);

    return NextResponse.json(
      {
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role,
        },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("[auth/company/register]", error);
    return NextResponse.json(
      { error: "Terjadi kesalahan pada server. Coba lagi." },
      { status: 500 }
    );
  }
}
