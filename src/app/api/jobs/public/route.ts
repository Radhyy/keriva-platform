import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { formatSalary } from "@/lib/jobFormat";

/**
 * Daftar lowongan publik yang sudah terbit (tanpa login).
 * Dipakai halaman /cari-lowongan. Iklan privat (advertisePrivately) tidak ditampilkan.
 */
export async function GET() {
  const jobs = await prisma.job.findMany({
    where: { status: "PUBLISHED", advertisePrivately: false },
    orderBy: [{ publishedAt: "desc" }, { createdAt: "desc" }],
    include: {
      roles: { orderBy: { sortOrder: "asc" }, select: { title: true } },
      company: {
        select: {
          id: true,
          name: true,
          companyProfile: {
            select: { name: true, logoUrl: true, location: true },
          },
        },
      },
    },
  });

  const items = jobs.map((job) => ({
    id: job.id,
    title: job.title,
    location: job.location,
    workType: job.workType,
    workplaceOption: job.workplaceOption,
    salary: formatSalary(job),
    adTier: job.adTier,
    publishedAt: (job.publishedAt ?? job.createdAt).toISOString(),
    companyName: job.company.companyProfile?.name ?? job.company.name,
    companyLogoUrl: job.company.companyProfile?.logoUrl ?? null,
  }));

  return NextResponse.json({ jobs: items });
}
