import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCompanyUser } from "@/lib/companySession";
import { ensureInvitationForApplication } from "@/lib/invitationAi";

/**
 * Mengambil seluruh undangan wawancara AI milik perusahaan yang sedang login.
 * Sekaligus membuatkan draf otomatis untuk pelamar berstatus "Siap Diundang" yang belum punya draf.
 */
export async function GET() {
  try {
    const company = await getCompanyUser();
    if (!company) {
      return NextResponse.json(
        { error: "Belum login sebagai perusahaan." },
        { status: 401 }
      );
    }

    const pendingApps = await prisma.jobApplication.findMany({
      where: {
        job: { companyId: company.id },
        status: "Siap Diundang",
        invitation: null,
      },
      select: { id: true },
      take: 15,
    });

    for (const app of pendingApps) {
      await ensureInvitationForApplication(app.id);
    }

    const rows = await prisma.interviewInvitation.findMany({
      where: {
        application: {
          job: { companyId: company.id },
        },
      },
      orderBy: [{ updatedAt: "desc" }],
      include: {
        application: {
          include: {
            job: {
              select: {
                id: true,
                title: true,
                location: true,
              },
            },
            applicant: {
              select: {
                id: true,
                name: true,
                email: true,
                profile: {
                  select: {
                    location: true,
                    avatarUrl: true,
                    headline: true,
                  },
                },
              },
            },
          },
        },
      },
    });

    const invitations = rows.map((row) => ({
      id: row.id,
      applicationId: row.applicationId,
      candidateName: row.application.applicant.name,
      candidateEmail: row.application.applicant.email,
      avatarUrl: row.application.applicant.profile?.avatarUrl ?? null,
      role: row.application.job.title,
      location:
        row.application.applicant.profile?.location ||
        row.application.job.location,
      matchScore: row.application.matchScore,
      status: row.status,
      scheduleDate: row.scheduleDate ?? "",
      scheduleTime: row.scheduleTime ?? "10:00 WIB",
      interviewMode: row.interviewMode,
      meetingLink: row.meetingLink ?? "",
      interviewerName: row.interviewerName ?? "",
      subject: row.subject,
      body: row.body,
      sentAt: row.sentAt ? row.sentAt.toISOString() : null,
      respondedAt: row.respondedAt ? row.respondedAt.toISOString() : null,
      candidateNote: row.candidateNote ?? null,
      updatedAt: row.updatedAt.toISOString(),
    }));

    return NextResponse.json({ invitations });
  } catch (err) {
    console.error("GET /api/invitations error:", err);
    return NextResponse.json(
      { error: "Gagal memuat daftar undangan AI." },
      { status: 500 }
    );
  }
}
