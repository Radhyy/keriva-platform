import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";

/**
 * Mencatat satu kali tampilan profil publik (profileViews +1).
 * Pengunjung yang sedang membuka profilnya sendiri tidak dihitung.
 */
export async function POST(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    const profile = await prisma.profile.findFirst({
      where: { id, isPublic: true, user: { role: "TALENT" } },
      select: { userId: true },
    });
    if (!profile) {
      return NextResponse.json(
        { error: "Profil tidak ditemukan." },
        { status: 404 }
      );
    }

    const session = await getSession();
    if (session?.userId === profile.userId) {
      return NextResponse.json({ ok: true, skipped: "self" });
    }

    await prisma.profile.update({
      where: { id },
      data: { profileViews: { increment: 1 } },
    });

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("POST /api/public-profiles/[id]/view error:", error);
    return NextResponse.json(
      { error: "Gagal mencatat tampilan profil." },
      { status: 500 }
    );
  }
}
