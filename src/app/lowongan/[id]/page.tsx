import { Suspense } from "react";
import { notFound } from "next/navigation";
import { JobDetailView, type JobDetailData } from "@/components/JobDetailView";
import { KerivaLoader } from "@/components/KerivaLoader";
import { prisma } from "@/lib/prisma";
import { formatSalary, payTypeLabel } from "@/lib/jobFormat";

/** Mengambil detail lowongan yang sudah terbit dari database. */
async function getPublishedJob(id: string): Promise<JobDetailData | null> {
  const job = await prisma.job.findFirst({
    where: { id, status: "PUBLISHED" },
    include: {
      roles: { orderBy: { sortOrder: "asc" } },
      company: {
        select: {
          name: true,
          companyProfile: {
            select: { name: true, logoUrl: true, industry: true },
          },
        },
      },
    },
  });
  if (!job) return null;

  return {
    id: job.id,
    title: job.title,
    company: job.company.companyProfile?.name ?? job.company.name,
    logoUrl: job.company.companyProfile?.logoUrl ?? null,
    location: job.location,
    industry: job.company.companyProfile?.industry ?? null,
    workplaceOption: job.workplaceOption ?? "On-site",
    workType: job.workType ?? "Tidak disebutkan",
    payType: payTypeLabel(job.payType),
    currency: job.currency ?? "IDR",
    salary: formatSalary(job),
    adTier: job.adTier,
    publishedAt: (job.publishedAt ?? job.createdAt).toISOString(),
    about: job.idealPrompt,
    roles: job.roles.map((role) => ({
      title: role.title,
      summary: role.summary,
      responsibilities: role.responsibilities,
      qualifications: role.qualifications,
    })),
  };
}

async function JobDetailContent({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ from?: string }>;
}) {
  const { id } = await params;
  const { from } = await searchParams;
  const job = await getPublishedJob(id);
  if (!job) notFound();

  return <JobDetailView job={job} fromSource={from} />;
}

export default function LowonganDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ from?: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-slate-50/70 p-10">
          <KerivaLoader label="Memuat detail lowongan..." />
        </div>
      }
    >
      <JobDetailContent params={params} searchParams={searchParams} />
    </Suspense>
  );
}
