import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { JobApplyView, type JobApplyData } from "@/components/JobApplyView";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";

/** Mengambil data ringkas lowongan yang siap dilamar dari database. */
async function getPublishedJob(id: string): Promise<JobApplyData | null> {
  const job = await prisma.job.findFirst({
    where: { id, status: "PUBLISHED" },
    select: {
      id: true,
      title: true,
      company: {
        select: {
          name: true,
          companyProfile: { select: { name: true, logoUrl: true } },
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
  };
}

/** Kartu informasi ketika pengguna belum login atau memakai akun perusahaan. */
function ApplyNotice({
  title,
  message,
  actionLabel,
  actionHref,
}: {
  title: string;
  message: string;
  actionLabel: string;
  actionHref: string;
}) {
  return (
    <div className="min-h-screen bg-slate-50/60 text-slate-900">
      <nav className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-3xl px-4 py-4 sm:px-6">
          <Link
            href="/"
            className="font-display text-lg font-bold tracking-tight text-slate-900"
          >
            Keriva
          </Link>
        </div>
      </nav>
      <main className="mx-auto flex max-w-3xl flex-col items-center px-4 py-24 text-center sm:px-6">
        <div className="w-full max-w-md rounded-3xl border border-slate-200/80 bg-white p-8 shadow-[0_10px_34px_rgba(15,23,42,0.04)]">
          <h1 className="font-display text-xl font-bold text-slate-900">
            {title}
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-slate-600">
            {message}
          </p>
          <Link
            href={actionHref}
            className="mt-6 inline-flex w-full items-center justify-center rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white shadow-sm shadow-blue-600/20 transition-all hover:bg-blue-700 active:scale-[0.98]"
          >
            {actionLabel}
          </Link>
        </div>
      </main>
    </div>
  );
}

async function JobApplyContent({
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

  const detailHref = from
    ? `/lowongan/${job.id}?from=${encodeURIComponent(from)}`
    : `/lowongan/${job.id}`;

  const session = await getSession();
  if (!session) {
    return (
      <ApplyNotice
        title="Masuk untuk melamar"
        message={`Silakan masuk atau daftar akun Keriva terlebih dahulu untuk mengirim lamaran ke posisi ${job.title} di ${job.company}.`}
        actionLabel="Masuk / Daftar"
        actionHref="/login"
      />
    );
  }

  const applicant = await prisma.user.findUnique({
    where: { id: session.userId },
    select: { role: true },
  });
  if (applicant?.role === "COMPANY") {
    return (
      <ApplyNotice
        title="Akun perusahaan tidak dapat melamar"
        message="Anda sedang masuk dengan akun perusahaan. Untuk melamar lowongan, silakan masuk menggunakan akun talent."
        actionLabel="Kembali ke Detail Lowongan"
        actionHref={detailHref}
      />
    );
  }

  return <JobApplyView job={job} fromSource={from} />;
}

export default function LowonganApplyPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ from?: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-slate-50/70 p-10 text-sm text-slate-500">
          Memuat halaman lamaran...
        </div>
      }
    >
      <JobApplyContent params={params} searchParams={searchParams} />
    </Suspense>
  );
}
