import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { formatSalary } from "@/lib/jobFormat";

/**
 * Mengambil daftar lamaran (JobApplication) milik talent yang sedang login.
 * Dipakai halaman "Lamaran Saya" (/lamaran-saya dan tab Lamaran di /profil).
 */
export async function GET() {
  const session = await getSession();
  if (!session) {
    return NextResponse.json(
      { error: "Silakan login untuk melihat lamaran Anda." },
      { status: 401 }
    );
  }

  const user = await prisma.user.findUnique({
    where: { id: session.userId },
    select: { id: true, name: true, role: true },
  });
  if (!user) {
    return NextResponse.json(
      { error: "Akun tidak ditemukan." },
      { status: 401 }
    );
  }

  const applications = await prisma.jobApplication.findMany({
    where: { applicantId: user.id },
    orderBy: { appliedAt: "desc" },
    include: {
      job: {
        select: {
          id: true,
          title: true,
          location: true,
          workType: true,
          workplaceOption: true,
          showPay: true,
          payMin: true,
          payMax: true,
          payType: true,
          company: {
            select: {
              name: true,
              companyProfile: { select: { name: true, logoUrl: true } },
            },
          },
        },
      },
    },
  });

  const defaultCv = `CV_${user.name.replace(/\s+/g, "_")}.pdf`;

  const formatted = applications.map((app) => {
    const job = app.job;
    return {
      id: app.id,
      jobId: job.id,
      jobTitle: job.title,
      company: job.company.companyProfile?.name ?? job.company.name,
      companyLogoUrl: job.company.companyProfile?.logoUrl ?? null,
      location: job.location,
      workMode: job.workplaceOption ?? null,
      jobType: job.workType ?? null,
      salaryRange: formatSalary(job),
      status: app.status,
      matchScore: app.matchScore,
      cvFileName: app.cvFileName || defaultCv,
      coverLetter: app.coverLetter,
      appliedAt: app.appliedAt.toISOString(),
      updatedAt: app.updatedAt.toISOString(),
    };
  });

  return NextResponse.json({ applications: formatted });
}
