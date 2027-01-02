import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";

/**
 * Mencatat satu kali penampilan profil di hasil pencarian (searchAppearances +1)
 * untuk setiap profil publik yang dikirim. Profil milik pencari sendiri dilewati.
 */
export async function POST(request: Request) {
  try {
    const body = (await request.json().catch(() => null)) as
      | { profileIds?: unknown }
      | null;
    const rawIds = Array.isArray(body?.profileIds) ? body.profileIds : [];
    const ids = rawIds.filter((value): value is string => typeof value === "string");

    if (ids.length === 0) {
      return NextResponse.json({ ok: true, updated: 0 });
    }

    const session = await getSession();

    const result = await prisma.profile.updateMany({
      where: {
        id: { in: ids },
        isPublic: true,
        user: {
          role: "TALENT",
          ...(session?.userId ? { id: { not: session.userId } } : {}),
        },
      },
      data: { searchAppearances: { increment: 1 } },
    });

    return NextResponse.json({ ok: true, updated: result.count });
  } catch (error) {
    console.error("POST /api/public-profiles/impressions error:", error);
    return NextResponse.json(
      { error: "Gagal mencatat penampilan pencarian." },
      { status: 500 }
    );
  }
}
