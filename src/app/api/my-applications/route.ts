import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

function formatSalary(
  currency: string | null,
  payMin: string | null,
  payMax: string | null,
  showPay: boolean
) {
  if (!showPay) return "Gaji dirahasiakan";
  const curr = currency || "IDR";
  if (payMin && payMax) return `${curr} ${payMin} – ${payMax}`;
  if (payMin) return `Mulai ${curr} ${payMin}`;
  if (payMax) return `Hingga ${curr} ${payMax}`;
  return "Kompetitif";
}

/**
 * Mengambil seluruh lamaran kerja milik pencari kerja yang sedang login,
 * beserta jadwal undangan wawancara AI untuk monitoring real-time di Lamaran Saya.
 */
export async function GET() {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json(
        { error: "Belum login." },
        { status: 401 }
      );
    }

    const rows = await prisma.jobApplication.findMany({
      where: { applicantId: session.userId },
      orderBy: { updatedAt: "desc" },
      include: {
        job: {
          select: {
            id: true,
            title: true,
            location: true,
            workplaceOption: true,
            workType: true,
            currency: true,
            payMin: true,
            payMax: true,
            showPay: true,
            company: {
              select: {
                name: true,
                companyProfile: {
                  select: {
                    logoUrl: true,
                  },
                },
              },
            },
          },
        },
        invitation: true,
      },
    });

    const applications = rows.map((row) => ({
      id: row.id,
      jobId: row.jobId,
      jobTitle: row.job.title,
      company: row.job.company.name,
      companyLogoUrl: row.job.company.companyProfile?.logoUrl ?? null,
      location: row.job.location,
      workMode: row.job.workplaceOption || "On-site",
      jobType: row.job.workType || "Full-time",
      salaryRange: formatSalary(
        row.job.currency,
        row.job.payMin,
        row.job.payMax,
        row.job.showPay
      ),
      status: row.status,
      matchScore: row.matchScore,
      cvUsed: row.cvFileName || "CV Profil Keriva (ATS)",
      appliedAt: row.appliedAt.toISOString(),
      updatedAt: row.updatedAt.toISOString(),
      invitation: row.invitation
        ? {
            id: row.invitation.id,
            status: row.invitation.status,
            scheduleDate: row.invitation.scheduleDate,
            scheduleTime: row.invitation.scheduleTime,
            interviewMode: row.invitation.interviewMode,
            meetingLink: row.invitation.meetingLink,
            interviewerName: row.invitation.interviewerName,
            sentAt: row.invitation.sentAt
              ? row.invitation.sentAt.toISOString()
              : null,
            respondedAt: row.invitation.respondedAt
              ? row.invitation.respondedAt.toISOString()
              : null,
            candidateNote: row.invitation.candidateNote,
          }
        : null,
    }));

    return NextResponse.json({ applications });
  } catch (err) {
    console.error("GET /api/my-applications error:", err);
    return NextResponse.json(
      { error: "Gagal memuat daftar lamaran Anda." },
      { status: 500 }
    );
  }
}
