"use client";

import Link from "next/link";
import { useState } from "react";
import { Footer } from "@/components/Footer";
import { Navbar } from "@/components/Navbar";
import { isNewlyPublished, relativeTimeId } from "@/lib/jobFormat";

export type JobDetailRole = {
  title: string;
  summary: string | null;
  responsibilities: string[];
  qualifications: string[];
};

export type JobDetailData = {
  id: string;
  title: string;
  company: string;
  logoUrl: string | null;
  location: string;
  industry: string | null;
  workplaceOption: string;
  workType: string;
  payType: string;
  currency: string;
  salary: string | null;
  adTier: string | null;
  publishedAt: string;
  about: string | null;
  roles: JobDetailRole[];
};

export function JobDetailView({
  job,
  fromSource,
}: {
  job: JobDetailData;
  fromSource?: string;
}) {
  const [saved, setSaved] = useState(false);

  const isFromLanding = fromSource === "landing";
  const backHref = isFromLanding ? "/#lowongan" : "/cari-lowongan";
  const backLabel = isFromLanding
    ? "Kembali ke Halaman Utama"
    : "Kembali ke Cari Lowongan";
  const applyHref = fromSource
    ? `/lowongan/${job.id}/lamar?from=${encodeURIComponent(fromSource)}`
    : `/lowongan/${job.id}/lamar`;
  const isNew = isNewlyPublished(job.publishedAt);

  return (
    <div className="min-h-screen bg-slate-50/70 text-slate-900">
      <Navbar />

      <main className="mx-auto max-w-6xl px-4 pt-28 pb-20 sm:px-6 sm:pt-32">
        {/* Tombol Kembali (menyesuaikan halaman asal) */}
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <Link
            href={backHref}
            className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 transition-colors hover:border-blue-300 hover:text-blue-600"
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              className="h-3.5 w-3.5"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M19 12H5" />
              <path d="M11 18l-6-6 6-6" />
            </svg>
            <span>{backLabel}</span>
          </Link>

          <span className="text-xs font-medium text-slate-400">
            Dipublikasikan {relativeTimeId(job.publishedAt)}
          </span>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Kolom Kiri: Detail Lengkap Lowongan (sesuai tabel Job & JobRole) */}
          <div className="space-y-6 lg:col-span-8">
            {/* Header Card */}
            <section className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-[0_10px_34px_rgba(15,23,42,0.03)] sm:p-8">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="flex items-start gap-4">
                  <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-slate-200/80 bg-white p-2 shadow-xs">
                    {job.logoUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={job.logoUrl}
                        alt={`Logo ${job.company}`}
                        className="h-full w-full object-contain"
                      />
                    ) : (
                      <svg
                        viewBox="0 0 24 24"
                        fill="none"
                        className="h-8 w-8 text-slate-400"
                        stroke="currentColor"
                        strokeWidth="1.8"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden="true"
                      >
                        <path d="M3 21h18" />
                        <path d="M5 21V5a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v16" />
                        <path d="M15 21V9a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v12" />
                        <path d="M9 7h1M9 11h1M9 15h1" />
                      </svg>
                    )}
                  </div>
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-sm font-semibold text-blue-600">
                        {job.company}
                      </span>
                      {job.adTier === "unggulan" && (
                        <span className="rounded-full border border-blue-200 bg-blue-50 px-2.5 py-0.5 text-[11px] font-semibold text-blue-700">
                          Lowongan Unggulan
                        </span>
                      )}
                      {isNew && (
                        <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700">
                          Baru
                        </span>
                      )}
                    </div>

                    <h1 className="mt-1 font-display text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                      {job.title}
                    </h1>

                    <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-slate-600">
                      <span className="inline-flex items-center gap-1.5 rounded-lg bg-slate-100 px-3 py-1 font-medium">
                        <svg
                          viewBox="0 0 24 24"
                          fill="none"
                          className="h-3.5 w-3.5 text-slate-500"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          aria-hidden="true"
                        >
                          <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
                          <circle cx="12" cy="10" r="3" />
                        </svg>
                        {job.location}
                      </span>
                      <span className="rounded-lg bg-slate-100 px-3 py-1 font-medium">
                        {job.workplaceOption}
                      </span>
                      <span className="rounded-lg bg-slate-100 px-3 py-1 font-medium">
                        {job.workType}
                      </span>
                      {job.industry && (
                        <span className="rounded-lg bg-blue-50 px-3 py-1 font-semibold text-blue-700">
                          {job.industry}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setSaved((prev) => !prev)}
                  className={`inline-flex cursor-pointer items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-semibold transition-all active:scale-95 ${
                    saved
                      ? "border-blue-200 bg-blue-50 text-blue-700"
                      : "border-slate-200 bg-white text-slate-600 hover:border-blue-200 hover:text-blue-600"
                  }`}
                >
                  <span>{saved ? "Saved" : "Save"}</span>
                  <svg
                    viewBox="0 0 24 24"
                    fill={saved ? "currentColor" : "none"}
                    className="h-3.5 w-3.5"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z" />
                  </svg>
                </button>
              </div>
            </section>

            {/* Ringkasan Kebutuhan (idealPrompt) */}
            {job.about && (
              <section className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm sm:p-7">
                <h2 className="font-display text-lg font-bold text-slate-900">
                  Tentang Posisi Ini
                </h2>
                <p className="mt-2.5 text-sm leading-relaxed text-slate-600">
                  {job.about}
                </p>
              </section>
            )}

            {/* Detail Role: Deskripsi, Tanggung Jawab & Kualifikasi (JobRole) */}
            {job.roles.map((role, idx) => (
              <section
                key={idx}
                className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm sm:p-7 space-y-6"
              >
                <div>
                  <h2 className="font-display text-lg font-bold text-slate-900">
                    {role.title}
                  </h2>
                  {role.summary && (
                    <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                      {role.summary}
                    </p>
                  )}
                </div>

                {role.responsibilities.length > 0 && (
                  <div>
                    <h3 className="font-display text-sm font-bold uppercase tracking-wider text-slate-800">
                      Tanggung Jawab
                    </h3>
                    <ul className="mt-3 space-y-2.5">
                      {role.responsibilities.map((item, rIdx) => (
                        <li
                          key={rIdx}
                          className="flex items-start gap-2.5 text-sm leading-relaxed text-slate-600"
                        >
                          <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-blue-600" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {role.qualifications.length > 0 && (
                  <div className="border-t border-slate-100 pt-5">
                    <h3 className="font-display text-sm font-bold uppercase tracking-wider text-slate-800">
                      Kualifikasi
                    </h3>
                    <ul className="mt-3 space-y-2.5">
                      {role.qualifications.map((item, qIdx) => (
                        <li
                          key={qIdx}
                          className="flex items-start gap-2.5 text-sm leading-relaxed text-slate-600"
                        >
                          <svg
                            viewBox="0 0 24 24"
                            fill="none"
                            className="mt-0.5 h-4 w-4 shrink-0 text-blue-600"
                            stroke="currentColor"
                            strokeWidth="2.3"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            aria-hidden="true"
                          >
                            <polyline points="20 6 9 17 4 12" />
                          </svg>
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </section>
            ))}
          </div>

          {/* Kolom Kanan: Ringkasan Kompensasi & Tombol Lamar Sekarang */}
          <aside className="space-y-6 lg:col-span-4">
            <section className="sticky top-24 rounded-3xl border border-slate-200/80 bg-white p-6 shadow-[0_14px_40px_rgba(15,23,42,0.05)]">
              <div className="border-b border-slate-100 pb-4">
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Kompensasi ({job.currency} · {job.payType})
                </p>
                <p className="mt-1 font-display text-2xl font-bold text-slate-900">
                  {job.salary ?? "Gaji Kompetitif"}
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  {job.location} · {job.workplaceOption} · {job.workType}
                </p>
              </div>

              <div className="mt-4 space-y-2.5 text-xs text-slate-600">
                <div className="flex items-center justify-between">
                  <span className="text-slate-400">Perusahaan</span>
                  <span className="font-semibold text-slate-800">
                    {job.company}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-400">Sistem Kerja</span>
                  <span className="font-semibold text-slate-800">
                    {job.workplaceOption}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-400">Tipe Pekerjaan</span>
                  <span className="font-semibold text-slate-800">
                    {job.workType}
                  </span>
                </div>
              </div>

              <Link
                href={applyHref}
                className="group mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-slate-900 px-5 py-3 text-sm font-semibold text-white shadow-sm shadow-slate-900/15 transition-all hover:bg-blue-600 hover:shadow-blue-600/25 active:scale-[0.98]"
              >
                <span>Lamar Sekarang</span>
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M5 12h14" />
                  <path d="m12 5 7 7-7 7" />
                </svg>
              </Link>
            </section>
          </aside>
        </div>
      </main>

      <Footer />
    </div>
  );
}
