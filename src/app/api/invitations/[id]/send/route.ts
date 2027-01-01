import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCompanyUser } from "@/lib/companySession";
import { sendKerivaEmail } from "@/lib/mailer";
import { toAbsoluteUrl } from "@/lib/appUrl";

/**
 * Menyetujui draf undangan, mengirim email sungguhan via Gmail SMTP ke kandidat,
 * dan memperbarui status undangan -> "Terkirim" serta status lamaran -> "Diundang".
 */
export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const company = await getCompanyUser();
    if (!company) {
      return NextResponse.json(
        { error: "Belum login sebagai perusahaan." },
        { status: 401 }
      );
    }

    const existing = await prisma.interviewInvitation.findFirst({
      where: {
        id,
        application: { job: { companyId: company.id } },
      },
      include: {
        application: {
          include: {
            job: {
              select: {
                title: true,
                company: {
                  select: {
                    name: true,
                    email: true,
                  },
                },
              },
            },
            applicant: {
              select: {
                id: true,
                name: true,
                email: true,
              },
            },
          },
        },
      },
    });

    if (!existing) {
      return NextResponse.json(
        { error: "Undangan tidak ditemukan." },
        { status: 404 }
      );
    }

    const payload = (await request.json().catch(() => ({}))) as {
      scheduleDate?: string;
      scheduleTime?: string;
      interviewMode?: string;
      meetingLink?: string;
      interviewerName?: string;
      subject?: string;
      body?: string;
    };

    const subject = (payload.subject ?? existing.subject).trim();
    const body = (payload.body ?? existing.body).trim();

    if (!subject || !body) {
      return NextResponse.json(
        { error: "Subjek dan isi email undangan wajib diisi." },
        { status: 400 }
      );
    }

    const scheduleDate =
      typeof payload.scheduleDate === "string"
        ? payload.scheduleDate.trim() || null
        : existing.scheduleDate;
    const scheduleTime =
      typeof payload.scheduleTime === "string"
        ? payload.scheduleTime.trim() || null
        : existing.scheduleTime;
    const interviewMode =
      payload.interviewMode === "Offline" ? "Offline" : existing.interviewMode;
    const meetingLink =
      typeof payload.meetingLink === "string"
        ? payload.meetingLink.trim() || null
        : existing.meetingLink;
    const interviewerName =
      typeof payload.interviewerName === "string"
        ? payload.interviewerName.trim() || null
        : existing.interviewerName;

    const applicantUrl = toAbsoluteUrl("/lamaran-saya");

    // Kirim email ke alamat email pelamar dengan Reply-To diarahkan ke email perusahaan.
    // Email memuat tautan ke halaman Lamaran Saya sebagai pengingat untuk memperbarui
    // status (menerima/menolak undangan wawancara).
    const mailResult = await sendKerivaEmail({
      to: existing.application.applicant.email,
      subject,
      body,
      replyTo: existing.application.job.company.email,
      companyName: existing.application.job.company.name,
      actionUrl: applicantUrl,
      actionLabel: "Perbarui Status di Keriva",
      footerNote:
        "Email ini dikirim otomatis oleh Keriva. Silakan buka halaman Lamaran Saya untuk menerima atau menolak undangan, agar status lamaran Anda selalu terbarui.",
    });

    const now = new Date();
    const [updatedInvitation] = await prisma.$transaction([
      prisma.interviewInvitation.update({
        where: { id: existing.id },
        data: {
          status: "Terkirim",
          scheduleDate,
          scheduleTime,
          interviewMode,
          meetingLink,
          interviewerName,
          subject,
          body,
          sentAt: now,
        },
      }),
      prisma.jobApplication.update({
        where: { id: existing.applicationId },
        data: { status: "Diundang" },
      }),
    ]);

    return NextResponse.json({
      invitation: updatedInvitation,
      mailMessageId: mailResult.messageId,
    });
  } catch (err) {
    console.error("POST /api/invitations/[id]/send error:", err);
    const message =
      err instanceof Error
        ? err.message
        : "Gagal mengirim email undangan wawancara.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
