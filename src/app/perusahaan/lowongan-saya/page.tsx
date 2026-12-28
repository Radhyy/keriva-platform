"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";
import { CompanySidebar } from "@/components/CompanySidebar";

type JobStatus = "Aktif" | "Draf" | "Ditutup";

type CompanyJob = {
  id: string;
  title: string;
  location: string;
  workplace: "On-site" | "Hybrid" | "Remote";
  workType: string;
  salary: string;
  status: JobStatus;
  applicants: number;
  strongMatches: number;
  avgMatch: number;
  postedAt: string;
  source: "AI Job Decomposer" | "Manual";
};

const INITIAL_COMPANY_JOBS: CompanyJob[] = [
  {
    id: "cj-1",
    title: "Frontend Developer (Next.js)",
    location: "Jakarta Selatan",
    workplace: "Hybrid",
    workType: "Full-time",
    salary: "Rp 8.000.000 – Rp 12.000.000",
    status: "Aktif",
    applicants: 42,
    strongMatches: 11,
    avgMatch: 88,
    postedAt: "2 hari yang lalu",
    source: "AI Job Decomposer",
  },
  {
    id: "cj-2",
    title: "Backend Developer",
    location: "Sidoarjo, Jawa Timur",
    workplace: "On-site",
    workType: "Full-time",
    salary: "Rp 7.500.000 – Rp 11.500.000",
    status: "Aktif",
    applicants: 38,
    strongMatches: 9,
    avgMatch: 85,
    postedAt: "3 hari yang lalu",
    source: "AI Job Decomposer",
  },
  {
    id: "cj-3",
    title: "Database Engineer",
    location: "Surabaya, Jawa Timur",
    workplace: "Hybrid",
    workType: "Full-time",
    salary: "Rp 9.000.000 – Rp 14.000.000",
    status: "Aktif",
    applicants: 24,
    strongMatches: 6,
    avgMatch: 82,
    postedAt: "5 hari yang lalu",
    source: "AI Job Decomposer",
  },
  {
    id: "cj-4",
    title: "DevOps Engineer",
    location: "Jakarta Pusat",
    workplace: "Remote",
    workType: "Full-time",
    salary: "Rp 11.000.000 – Rp 16.000.000",
    status: "Aktif",
    applicants: 19,
    strongMatches: 5,
    avgMatch: 76,
    postedAt: "1 minggu yang lalu",
    source: "AI Job Decomposer",
  },
  {
    id: "cj-5",
    title: "UI/UX Product Designer",
    location: "Yogyakarta",
    workplace: "Remote",
    workType: "Kontrak",
    salary: "Rp 6.500.000 – Rp 9.500.000",
    status: "Draf",
    applicants: 0,
    strongMatches: 0,
    avgMatch: 0,
    postedAt: "Disimpan sebagai draf",
    source: "Manual",
  },
  {
    id: "cj-6",
    title: "QA Automation Engineer",
    location: "Bandung",
    workplace: "Hybrid",
    workType: "Full-time",
    salary: "Rp 7.000.000 – Rp 10.000.000",
    status: "Ditutup",
    applicants: 25,
    strongMatches: 4,
    avgMatch: 81,
    postedAt: "3 minggu yang lalu",
    source: "Manual",
  },
];

const STATUS_FILTERS: Array<"Semua" | JobStatus> = [
  "Semua",
  "Aktif",
  "Draf",
  "Ditutup",
];

export default function LowonganSayaPage() {
  const [jobs, setJobs] = useState<CompanyJob[]>(INITIAL_COMPANY_JOBS);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"Semua" | JobStatus>(
    "Semua"
  );

  const filteredJobs = useMemo(() => {
    const q = search.trim().toLowerCase();
    return jobs.filter((job) => {
      const matchStatus =
        statusFilter === "Semua" || job.status === statusFilter;
      const matchQuery =
        !q ||
        job.title.toLowerCase().includes(q) ||
        job.location.toLowerCase().includes(q);
      return matchStatus && matchQuery;
    });
  }, [jobs, search, statusFilter]);

  const toggleStatus = (id: string) => {
    setJobs((prev) =>
      prev.map((job) => {
        if (job.id !== id) return job;
        const nextStatus: JobStatus =
          job.status === "Aktif" ? "Ditutup" : "Aktif";
        return { ...job, status: nextStatus };
      })
    );
  };

  const deleteJob = (id: string) => {
    setJobs((prev) => prev.filter((job) => job.id !== id));
  };

  const activeCount = jobs.filter((j) => j.status === "Aktif").length;
  const totalApplicants = jobs.reduce((sum, j) => sum + j.applicants, 0);
  const totalStrong = jobs.reduce((sum, j) => sum + j.strongMatches, 0);

  return (
    <div className="flex min-h-screen bg-slate-50/70 text-slate-900">
      <CompanySidebar />

      <div className="flex-1 px-4 py-6 sm:px-8 lg:px-10 lg:py-8">
        {/* Top Bar */}
        <header className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Link
              href="/perusahaan"
              className="inline-flex items-center lg:hidden"
            >
              <Image
                src="/KerivaLogoNewblack.png"
                alt="Keriva"
                width={110}
                height={32}
                className="h-6 w-auto object-contain"
              />
            </Link>
            <div>
              <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                Lowongan Saya
              </h1>
              <p className="mt-0.5 text-xs text-slate-500">
                Kelola seluruh lowongan aktif, draf, dan hasil pemecahan AI Job
                Decomposer.
              </p>
            </div>
          </div>

          <Link
            href="/perusahaan/buat-lowongan"
            className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-xs font-semibold text-white shadow-sm shadow-blue-600/20 transition-colors hover:bg-blue-700"
          >
            <span>+ Buat Lowongan AI</span>
          </Link>
        </header>

        {/* Summary Strip (1 Baris 4 Kartu ala Referensi) */}
        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {[
            {
              title: "Total Lowongan",
              value: `${jobs.length}`,
              sub: "+2 bulan ini",
              dotColor: "bg-indigo-400",
              heights: [3, 2, 4, 2, 3, 2, 3, 5, 3],
            },
            {
              title: "Sedang Aktif",
              value: `${activeCount}`,
              sub: `${jobs.length > 0 ? Math.round((activeCount / jobs.length) * 100) : 0}% aktif`,
              dotColor: "bg-sky-400",
              heights: [2, 4, 2, 3, 1, 2, 3, 4, 5],
            },
            {
              title: "Total Pelamar",
              value: `${totalApplicants}`,
              sub: "+24 minggu ini",
              dotColor: "bg-emerald-400",
              heights: [2, 3, 5, 4, 2, 3, 4, 3, 5],
            },
            {
              title: "Kandidat Kuat AI",
              value: `${totalStrong}`,
              sub: "Match ≥ 80%",
              dotColor: "bg-amber-400",
              heights: [2, 3, 2, 4, 3, 5, 3, 4, 3],
            },
          ].map((stat) => (
            <div
              key={stat.title}
              className="flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-white p-5 shadow-[0_6px_20px_rgba(15,23,42,0.02)]"
            >
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs font-semibold text-slate-700">
                  {stat.title}
                </p>
                <span className="flex h-7 w-7 items-center justify-center rounded-full border border-slate-200 text-slate-500">
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    className="h-3.5 w-3.5"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M7 17L17 7" />
                    <path d="M8 7h9v9" />
                  </svg>
                </span>
              </div>

              <div className="mt-5 flex items-end justify-between gap-3">
                <div>
                  <div className="flex items-center gap-1.5">
                    <span className="font-display text-2xl font-bold tracking-tight text-slate-900">
                      {stat.value}
                    </span>
                    <span className="text-xs font-bold text-emerald-500">
                      ↑
                    </span>
                  </div>
                  <p className="mt-0.5 text-[11px] font-medium text-slate-500">
                    {stat.sub}
                  </p>
                </div>

                {/* Mini Dot Matrix Chart */}
                <div
                  aria-hidden="true"
                  className="flex items-end gap-[3px]"
                >
                  {stat.heights.map((count, colIdx) => (
                    <div
                      key={colIdx}
                      className="flex flex-col-reverse gap-[3px]"
                    >
                      {Array.from({ length: count }).map((_, dotIdx) => (
                        <span
                          key={dotIdx}
                          className={`h-1 w-1 rounded-full ${stat.dotColor}`}
                        />
                      ))}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Search & Status Filter */}
        <div className="mt-6 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div className="flex flex-wrap items-center gap-2">
            {STATUS_FILTERS.map((status) => {
              const active = statusFilter === status;
              return (
                <button
                  key={status}
                  type="button"
                  onClick={() => setStatusFilter(status)}
                  className={`cursor-pointer rounded-full border px-4 py-1.5 text-xs font-semibold transition-all ${
                    active
                      ? "border-slate-900 bg-slate-900 text-white"
                      : "border-slate-200 bg-white text-slate-600 hover:border-blue-300 hover:text-blue-600"
                  }`}
                >
                  {status}
                </button>
              );
            })}
          </div>

          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari posisi atau kota..."
            className="w-full rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none sm:w-64"
          />
        </div>

        {/* Daftar Lowongan */}
        <div className="mt-6 space-y-4">
          {filteredJobs.length === 0 ? (
            <div className="rounded-3xl border border-dashed border-slate-200 bg-white p-10 text-center">
              <p className="font-display text-base font-bold text-slate-800">
                Belum ada lowongan pada filter ini
              </p>
              <Link
                href="/perusahaan/buat-lowongan"
                className="mt-3 inline-block text-xs font-semibold text-blue-600 hover:underline"
              >
                + Buat lowongan baru dengan AI
              </Link>
            </div>
          ) : (
            filteredJobs.map((job) => (
              <article
                key={job.id}
                className="flex flex-col justify-between gap-5 rounded-3xl border border-slate-200/80 bg-white p-6 shadow-[0_6px_20px_rgba(15,23,42,0.02)] transition-colors hover:border-blue-200 lg:flex-row lg:items-center"
              >
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                        job.status === "Aktif"
                          ? "bg-emerald-50 text-emerald-700"
                          : job.status === "Draf"
                            ? "bg-amber-50 text-amber-700"
                            : "bg-slate-100 text-slate-600"
                      }`}
                    >
                      {job.status}
                    </span>
                    <span className="rounded-full bg-blue-50 px-2.5 py-0.5 text-[11px] font-semibold text-blue-600">
                      {job.source}
                    </span>
                    <span className="text-xs text-slate-400">
                      {job.postedAt}
                    </span>
                  </div>

                  <h2 className="font-display mt-2 text-lg font-bold text-slate-900">
                    {job.title}
                  </h2>

                  <p className="mt-1 text-xs text-slate-500">
                    {job.location} · {job.workplace} · {job.workType} ·{" "}
                    <span className="font-semibold text-slate-700">
                      {job.salary}
                    </span>
                  </p>
                </div>

                {/* Metrics & Actions */}
                <div className="flex flex-wrap items-center justify-between gap-4 border-t border-slate-100 pt-4 lg:border-t-0 lg:pt-0">
                  <div className="flex items-center gap-5 text-xs">
                    <div>
                      <p className="font-display text-base font-bold text-slate-900">
                        {job.applicants}
                      </p>
                      <p className="text-[11px] text-slate-400">Pelamar</p>
                    </div>
                    <div>
                      <p className="font-display text-base font-bold text-blue-600">
                        {job.strongMatches}
                      </p>
                      <p className="text-[11px] text-slate-400">
                        Kandidat Kuat
                      </p>
                    </div>
                    <div>
                      <p className="font-display text-base font-bold text-slate-900">
                        {job.avgMatch > 0 ? `${job.avgMatch}%` : "–"}
                      </p>
                      <p className="text-[11px] text-slate-400">Avg. Match</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => toggleStatus(job.id)}
                      className="cursor-pointer rounded-xl border border-slate-200 px-3.5 py-2 text-xs font-semibold text-slate-700 transition-colors hover:border-blue-300 hover:text-blue-600"
                    >
                      {job.status === "Aktif" ? "Tutup" : "Aktifkan"}
                    </button>
                    <Link
                      href="/perusahaan/buat-lowongan"
                      className="rounded-xl bg-blue-50 px-3.5 py-2 text-xs font-semibold text-blue-700 transition-colors hover:bg-blue-100"
                    >
                      Edit
                    </Link>
                    <button
                      type="button"
                      onClick={() => deleteJob(job.id)}
                      className="cursor-pointer rounded-xl px-3 py-2 text-xs font-semibold text-slate-400 transition-colors hover:bg-red-50 hover:text-red-600"
                    >
                      Hapus
                    </button>
                  </div>
                </div>
              </article>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
