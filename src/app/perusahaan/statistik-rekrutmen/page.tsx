"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";
import { CompanySidebar } from "@/components/CompanySidebar";

type PeriodKey = "7 Hari" | "30 Hari" | "90 Hari" | "Tahun Ini";

type RolePerformanceRow = {
  id: string;
  title: string;
  location: string;
  workplace: string;
  status: "Aktif" | "Ditutup";
  applicants: number;
  shortlisted: number;
  invited: number;
  hired: number;
  avgMatch: number;
  timeToHireDays: number;
};

type RecentPipelineRow = {
  id: string;
  name: string;
  role: string;
  matchScore: number;
  stage: "Baru Masuk" | "Shortlisted" | "Siap Diundang" | "Diundang" | "Diterima";
  updatedAt: string;
};

const ROLE_PERFORMANCE: RolePerformanceRow[] = [
  {
    id: "role-1",
    title: "Frontend Developer",
    location: "Jakarta Selatan",
    workplace: "Hybrid",
    status: "Aktif",
    applicants: 48,
    shortlisted: 24,
    invited: 16,
    hired: 5,
    avgMatch: 91,
    timeToHireDays: 9,
  },
  {
    id: "role-2",
    title: "Backend Developer",
    location: "Surabaya",
    workplace: "On-site",
    status: "Aktif",
    applicants: 41,
    shortlisted: 21,
    invited: 14,
    hired: 4,
    avgMatch: 88,
    timeToHireDays: 11,
  },
  {
    id: "role-3",
    title: "DevOps Engineer",
    location: "Jakarta Pusat",
    workplace: "Hybrid",
    status: "Aktif",
    applicants: 26,
    shortlisted: 12,
    invited: 9,
    hired: 3,
    avgMatch: 86,
    timeToHireDays: 14,
  },
  {
    id: "role-4",
    title: "UI/UX Product Designer",
    location: "Yogyakarta",
    workplace: "Remote",
    status: "Aktif",
    applicants: 33,
    shortlisted: 17,
    invited: 8,
    hired: 2,
    avgMatch: 89,
    timeToHireDays: 10,
  },
];

const RECENT_PIPELINE: RecentPipelineRow[] = [
  {
    id: "cand-1",
    name: "Radhiyya Akbar",
    role: "Frontend Developer",
    matchScore: 94,
    stage: "Siap Diundang",
    updatedAt: "10 menit lalu",
  },
  {
    id: "cand-2",
    name: "Nadia Permata",
    role: "Backend Developer",
    matchScore: 91,
    stage: "Diundang",
    updatedAt: "1 jam lalu",
  },
  {
    id: "cand-3",
    name: "Dimas Pratama",
    role: "DevOps Engineer",
    matchScore: 89,
    stage: "Diterima",
    updatedAt: "3 jam lalu",
  },
  {
    id: "cand-4",
    name: "Siti Rahmawati",
    role: "UI/UX Product Designer",
    matchScore: 88,
    stage: "Shortlisted",
    updatedAt: "Hari ini",
  },
];

const STAGE_BADGE: Record<RecentPipelineRow["stage"], string> = {
  "Baru Masuk": "border-slate-200 bg-slate-50 text-slate-700",
  Shortlisted: "border-blue-200 bg-blue-50 text-blue-700",
  "Siap Diundang": "border-amber-200 bg-amber-50 text-amber-700",
  Diundang: "border-indigo-200 bg-indigo-50 text-indigo-700",
  Diterima: "border-emerald-200 bg-emerald-50 text-emerald-700",
};

const PERIOD_FACTOR: Record<PeriodKey, number> = {
  "7 Hari": 0.35,
  "30 Hari": 1,
  "90 Hari": 2.4,
  "Tahun Ini": 4.2,
};

function initials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() ?? "")
    .join("");
}

export default function StatistikRekrutmenPage() {
  const [period, setPeriod] = useState<PeriodKey>("30 Hari");
  const [search, setSearch] = useState("");

  const factor = PERIOD_FACTOR[period];

  const scaledRoles = useMemo(() => {
    const q = search.trim().toLowerCase();
    return ROLE_PERFORMANCE.map((row) => ({
      ...row,
      applicants: Math.max(1, Math.round(row.applicants * factor)),
      shortlisted: Math.max(1, Math.round(row.shortlisted * factor)),
      invited: Math.max(1, Math.round(row.invited * factor)),
      hired: Math.max(1, Math.round(row.hired * factor)),
    })).filter(
      (row) =>
        !q ||
        row.title.toLowerCase().includes(q) ||
        row.location.toLowerCase().includes(q)
    );
  }, [factor, search]);

  const totalApplicants = Math.round(148 * factor);
  const totalInvited = Math.round(47 * factor);
  const conversionRate = ((totalInvited / totalApplicants) * 100).toFixed(1);

  return (
    <div className="flex min-h-screen bg-slate-50/70 text-slate-900">
      <CompanySidebar />

      <div className="flex-1 px-4 py-6 sm:px-8 lg:px-10 lg:py-8">
        {/* Header */}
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
                Statistik Rekrutmen
              </h1>
              <p className="mt-0.5 text-xs text-slate-500 sm:text-sm">
                Pantau performa funnel seleksi, kecepatan rekrutmen, dan
                konversi pelamar per posisi.
              </p>
            </div>
          </div>

          {/* Period Selector Pills */}
          <div className="flex flex-wrap items-center gap-1.5 rounded-full border border-slate-200 bg-white p-1 shadow-xs">
            {(["7 Hari", "30 Hari", "90 Hari", "Tahun Ini"] as const).map(
              (item) => {
                const active = period === item;
                return (
                  <button
                    key={item}
                    type="button"
                    onClick={() => setPeriod(item)}
                    className={`cursor-pointer rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all ${
                      active
                        ? "bg-slate-900 text-white shadow-xs"
                        : "text-slate-600 hover:text-blue-600"
                    }`}
                  >
                    {item}
                  </button>
                );
              }
            )}
          </div>
        </header>

        {/* Summary Strip (4 KPI Cards) */}
        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {[
            {
              title: "Total Pelamar Masuk",
              value: `${totalApplicants}`,
              sub: `+24% pada periode ${period}`,
              dotColor: "bg-indigo-400",
              heights: [2, 3, 4, 3, 5, 4, 5, 3, 5],
            },
            {
              title: "Konversi ke Wawancara",
              value: `${conversionRate}%`,
              sub: `${totalInvited} kandidat diundang`,
              dotColor: "bg-blue-500",
              heights: [3, 2, 4, 4, 3, 5, 4, 5, 4],
            },
            {
              title: "Rata-rata Time to Hire",
              value: "11 Hari",
              sub: "3 hari lebih cepat dari target",
              dotColor: "bg-emerald-400",
              heights: [4, 3, 3, 4, 2, 3, 2, 3, 2],
            },
            {
              title: "Akurasi AI Talent Match",
              value: "92%",
              sub: "Kandidat lolos shortlist",
              dotColor: "bg-amber-400",
              heights: [3, 4, 4, 5, 4, 5, 4, 5, 5],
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
                    <span className="font-display text-2xl font-bold tracking-tight text-slate-900 tabular-nums">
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

                <div aria-hidden="true" className="flex items-end gap-[3px]">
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

        {/* Funnel Seleksi & Sumber Kandidat */}
        <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
          <section className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm lg:col-span-7">
            <h2 className="font-display text-base font-bold text-slate-900">
              Funnel Tahap Seleksi
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Distribusi kandidat pada setiap tahapan rekrutmen periode{" "}
              {period}.
            </p>

            <div className="mt-5 space-y-3.5">
              {[
                { label: "Baru Masuk", count: totalApplicants, pct: 100, color: "bg-slate-800" },
                { label: "Shortlisted HRD", count: Math.round(74 * factor), pct: 50, color: "bg-blue-600" },
                { label: "Siap Diundang", count: Math.round(52 * factor), pct: 35, color: "bg-sky-500" },
                { label: "Diundang Wawancara", count: totalInvited, pct: 32, color: "bg-indigo-500" },
                { label: "Diterima (Hired)", count: Math.round(14 * factor), pct: 9, color: "bg-emerald-500" },
              ].map((stage) => (
                <div key={stage.label}>
                  <div className="mb-1 flex items-center justify-between text-xs">
                    <span className="font-semibold text-slate-700">
                      {stage.label}
                    </span>
                    <span className="font-bold text-slate-900 tabular-nums">
                      {stage.count}{" "}
                      <span className="font-medium text-slate-400">
                        ({stage.pct}%)
                      </span>
                    </span>
                  </div>
                  <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
                    <div
                      className={`h-full rounded-full ${stage.color}`}
                      style={{ width: `${stage.pct}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm lg:col-span-5">
            <h2 className="font-display text-base font-bold text-slate-900">
              Sumber Kandidat Terbaik
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Kontribusi kanal rekrutmen terhadap kandidat lolos shortlist.
            </p>

            <div className="mt-5 space-y-3">
              {[
                {
                  source: "AI Talent Matching",
                  share: "48%",
                  desc: "Rekomendasi otomatis berdasarkan kecocokan skill & proyek",
                  badge: "Terbaik",
                },
                {
                  source: "Halaman Cari Lowongan",
                  share: "34%",
                  desc: "Pelamar organik yang melamar langsung lewat portal Keriva",
                  badge: "Stabil",
                },
                {
                  source: "Undangan AI Langsung",
                  share: "18%",
                  desc: "Kandidat pasif yang merespons undangan wawancara AI",
                  badge: "Responsif",
                },
              ].map((src) => (
                <div
                  key={src.source}
                  className="rounded-2xl border border-slate-100 bg-slate-50/70 p-4"
                >
                  <div className="flex items-center justify-between gap-2">
                    <p className="font-display text-sm font-bold text-slate-900">
                      {src.source}
                    </p>
                    <div className="flex items-center gap-2">
                      <span className="rounded-full border border-blue-200 bg-blue-50 px-2 py-0.5 text-[10px] font-semibold text-blue-700">
                        {src.badge}
                      </span>
                      <span className="font-display text-sm font-bold text-blue-600 tabular-nums">
                        {src.share}
                      </span>
                    </div>
                  </div>
                  <p className="mt-1 text-xs text-slate-500">{src.desc}</p>
                </div>
              ))}
            </div>
          </section>
        </div>

        {/* TABEL PREMIUM 1: Performa Rekrutmen per Posisi */}
        <section className="mt-6 overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-[0_10px_34px_rgba(15,23,42,0.03)]">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-6 py-5">
            <div>
              <h2 className="font-display text-base font-bold text-slate-900">
                Performa Rekrutmen per Posisi
              </h2>
              <p className="mt-0.5 text-xs text-slate-500">
                Ringkasan jumlah pelamar, tingkat konversi, kecepatan seleksi,
                dan rata-rata skor AI.
              </p>
            </div>

            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari posisi atau kota..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:outline-none sm:w-60"
            />
          </div>

          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50/80 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  <th className="px-6 py-3.5">Posisi &amp; Lokasi</th>
                  <th className="px-4 py-3.5">Status</th>
                  <th className="px-4 py-3.5 text-right">Pelamar</th>
                  <th className="px-4 py-3.5 text-right">Shortlisted</th>
                  <th className="px-4 py-3.5 text-right">Diundang</th>
                  <th className="px-4 py-3.5 text-right">Diterima</th>
                  <th className="px-4 py-3.5">Avg. Match AI</th>
                  <th className="px-6 py-3.5 text-right">Time to Hire</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {scaledRoles.map((row) => (
                  <tr
                    key={row.id}
                    className="transition-colors hover:bg-blue-50/35"
                  >
                    <td className="px-6 py-4">
                      <p className="font-display text-sm font-bold text-slate-900">
                        {row.title}
                      </p>
                      <p className="mt-0.5 text-[11px] text-slate-500">
                        {row.location} · {row.workplace}
                      </p>
                    </td>
                    <td className="px-4 py-4">
                      <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700">
                        <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                        {row.status}
                      </span>
                    </td>
                    <td className="px-4 py-4 text-right font-semibold text-slate-900 tabular-nums">
                      {row.applicants}
                    </td>
                    <td className="px-4 py-4 text-right font-semibold text-blue-700 tabular-nums">
                      {row.shortlisted}
                    </td>
                    <td className="px-4 py-4 text-right font-semibold text-slate-700 tabular-nums">
                      {row.invited}
                    </td>
                    <td className="px-4 py-4 text-right font-bold text-emerald-600 tabular-nums">
                      {row.hired}
                    </td>
                    <td className="px-4 py-4">
                      <div className="flex items-center gap-2.5">
                        <div className="h-1.5 w-20 overflow-hidden rounded-full bg-slate-100">
                          <div
                            className="h-full rounded-full bg-blue-600"
                            style={{ width: `${row.avgMatch}%` }}
                          />
                        </div>
                        <span className="font-bold text-slate-800 tabular-nums">
                          {row.avgMatch}%
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-right font-medium text-slate-600 tabular-nums">
                      {row.timeToHireDays} hari
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* TABEL PREMIUM 2: Aktivitas Pipeline Kandidat Terbaru */}
        <section className="mt-6 overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-[0_10px_34px_rgba(15,23,42,0.03)]">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-6 py-5">
            <div>
              <h2 className="font-display text-base font-bold text-slate-900">
                Aktivitas Pipeline Kandidat Terbaru
              </h2>
              <p className="mt-0.5 text-xs text-slate-500">
                Pembaruan tahap seleksi kandidat yang sedang berjalan.
              </p>
            </div>
            <Link
              href="/perusahaan/kandidat"
              className="text-xs font-semibold text-blue-600 hover:underline"
            >
              Lihat Semua Kandidat →
            </Link>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50/80 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  <th className="px-6 py-3.5">Kandidat</th>
                  <th className="px-4 py-3.5">Posisi Dilamar</th>
                  <th className="px-4 py-3.5">Skor Match AI</th>
                  <th className="px-4 py-3.5">Tahap Seleksi</th>
                  <th className="px-4 py-3.5">Pembaruan</th>
                  <th className="px-6 py-3.5 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {RECENT_PIPELINE.map((item) => (
                  <tr
                    key={item.id}
                    className="transition-colors hover:bg-blue-50/35"
                  >
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-blue-50 font-display text-[11px] font-bold text-blue-700">
                          {initials(item.name)}
                        </span>
                        <span className="font-display text-sm font-bold text-slate-900">
                          {item.name}
                        </span>
                      </div>
                    </td>
                    <td className="px-4 py-4 font-medium text-slate-700">
                      {item.role}
                    </td>
                    <td className="px-4 py-4">
                      <span className="font-bold text-blue-600 tabular-nums">
                        ★ {item.matchScore}%
                      </span>
                    </td>
                    <td className="px-4 py-4">
                      <span
                        className={`inline-flex rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${STAGE_BADGE[item.stage]}`}
                      >
                        {item.stage}
                      </span>
                    </td>
                    <td className="px-4 py-4 text-slate-500">
                      {item.updatedAt}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <Link
                        href="/perusahaan/kandidat"
                        className="inline-flex items-center rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-[11px] font-semibold text-slate-700 transition-colors hover:border-blue-300 hover:text-blue-600"
                      >
                        Tinjau
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </div>
  );
}
