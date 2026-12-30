import { prisma } from "@/lib/prisma";

/** Lowongan milik perusahaan, lengkap dengan info dasar untuk tabel performa. */
export type RecruitmentJobRow = {
  id: string;
  title: string;
  location: string;
  workplace: string;
  status: string; // "PUBLISHED" | "DRAFT" | "CLOSED"
  createdAt: string;
};

/** Satu lamaran (pelamar) pada sebuah lowongan perusahaan. */
export type RecruitmentApplicationRow = {
  id: string;
  jobId: string;
  jobTitle: string;
  applicantName: string;
  status: string;
  matchScore: number;
  appliedAt: string;
  updatedAt: string;
};

export type RecruitmentStats = {
  jobs: RecruitmentJobRow[];
  applications: RecruitmentApplicationRow[];
};

/**
 * Mengambil seluruh lowongan & lamaran milik sebuah perusahaan sebagai bahan
 * mentah perhitungan statistik rekrutmen. Perhitungan periode/KPI dilakukan
 * di sisi klien agar pemilihan periode tidak perlu memanggil API lagi.
 */
export async function getCompanyRecruitmentStats(
  companyId: string
): Promise<RecruitmentStats> {
  const [jobs, applications] = await Promise.all([
    prisma.job.findMany({
      where: { companyId },
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        title: true,
        location: true,
        workplaceOption: true,
        status: true,
        createdAt: true,
      },
    }),
    prisma.jobApplication.findMany({
      where: { job: { companyId } },
      orderBy: { appliedAt: "desc" },
      select: {
        id: true,
        jobId: true,
        status: true,
        matchScore: true,
        appliedAt: true,
        updatedAt: true,
        job: { select: { title: true } },
        applicant: { select: { name: true } },
      },
    }),
  ]);

  return {
    jobs: jobs.map((job) => ({
      id: job.id,
      title: job.title,
      location: job.location,
      workplace: job.workplaceOption || "On-site",
      status: job.status,
      createdAt: job.createdAt.toISOString(),
    })),
    applications: applications.map((app) => ({
      id: app.id,
      jobId: app.jobId,
      jobTitle: app.job.title,
      applicantName: app.applicant.name,
      status: app.status,
      matchScore: app.matchScore,
      appliedAt: app.appliedAt.toISOString(),
      updatedAt: app.updatedAt.toISOString(),
    })),
  };
}
