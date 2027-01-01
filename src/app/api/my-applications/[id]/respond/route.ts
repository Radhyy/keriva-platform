import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { sendKerivaEmail } from "@/lib/mailer";
import { toAbsoluteUrl } from "@/lib/appUrl";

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
        job: {
          select: {
            title: true,
            company: {
              select: { name: true, email: true },
            },
          },
        },
        applicant: {
          select: { name: true, email: true },
        },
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

    // Notifikasi email ke perusahaan agar segera memperbarui status lamaran
    // (Diterima/Ditolak) di website melalui halaman profil pelamar.
    const candidateUrl = toAbsoluteUrl(
      `/perusahaan/kandidat/${application.id}`
    );
    const decisionLabel =
      body.decision === "Diterima" ? "MENERIMA" : "MENOLAK";
    const companyEmail = application.job.company.email;
    if (companyEmail) {
      try {
        await sendKerivaEmail({
          to: companyEmail,
          replyTo: application.applicant.email,
          companyName: application.job.company.name,
          subject: `Konfirmasi Wawancara: ${application.applicant.name} ${decisionLabel} undangan (${application.job.title})`,
          body: `Halo Tim Rekrutmen ${application.job.company.name},

Kandidat ${application.applicant.name} telah memberikan konfirmasi undangan wawancara untuk posisi ${application.job.title} di platform Keriva.

- Keputusan kandidat: ${decisionLabel} undangan wawancara
- Email kandidat: ${application.applicant.email}

Harap buka halaman profil pelamar di website Keriva untuk meninjau hasil wawancara dan memperbarui status lamaran (Diterima/Ditolak) sebagai kelanjutan proses seleksi.`,
          actionUrl: candidateUrl,
          actionLabel: "Perbarui Status di Website",
          footerNote:
            "Email ini dikirim otomatis oleh Keriva. Segera perbarui status lamaran kandidat di website agar pelamar mendapat pemberitahuan terbaru.",
        });
      } catch (mailErr) {
        console.error(
          "Gagal mengirim email notifikasi konfirmasi ke perusahaan:",
          mailErr
        );
      }
    }

    return NextResponse.json({ invitation: updated });
  } catch (err) {
    console.error("POST /api/my-applications/[id]/respond error:", err);
    return NextResponse.json(
      { error: "Gagal mengirim konfirmasi undangan." },
      { status: 500 }
    );
  }
}
