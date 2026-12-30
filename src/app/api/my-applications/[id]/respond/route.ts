import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

/**
 * Konfirmasi undangan wawancara oleh pelamar ("Diterima" atau "Ditolak").
 */
export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const session = await getSession();
    if (!session) {
      return NextResponse.json(
        { error: "Belum login." },
        { status: 401 }
      );
    }

    const body = (await request.json().catch(() => ({}))) as {
      decision?: string;
      note?: string;
    };

    if (body.decision !== "Diterima" && body.decision !== "Ditolak") {
      return NextResponse.json(
        { error: "Pilihan konfirmasi tidak valid." },
        { status: 400 }
      );
    }

    const application = await prisma.jobApplication.findFirst({
      where: {
        id,
        applicantId: session.userId,
      },
      include: {
        invitation: true,
      },
    });

    if (!application || !application.invitation) {
      return NextResponse.json(
        { error: "Undangan wawancara tidak ditemukan." },
        { status: 404 }
      );
    }

    const updated = await prisma.interviewInvitation.update({
      where: { id: application.invitation.id },
      data: {
        status: body.decision,
        respondedAt: new Date(),
        candidateNote:
          typeof body.note === "string" ? body.note.trim() || null : null,
      },
    });

    return NextResponse.json({ invitation: updated });
  } catch (err) {
    console.error("POST /api/my-applications/[id]/respond error:", err);
    return NextResponse.json(
      { error: "Gagal mengirim konfirmasi undangan." },
      { status: 500 }
    );
  }
}
