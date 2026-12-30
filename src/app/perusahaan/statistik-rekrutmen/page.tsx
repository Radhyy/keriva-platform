"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import { CompanySidebar } from "@/components/CompanySidebar";
import type {
  RecruitmentApplicationRow,
  RecruitmentJobRow,
  RecruitmentStats,
} from "@/lib/recruitmentStats";

type PeriodKey = "7 Hari" | "30 Hari" | "90 Hari" | "Tahun Ini";

const PERIOD_OPTIONS: PeriodKey[] = ["7 Hari", "30 Hari", "90 Hari", "Tahun Ini"];

// Tahapan seleksi bersifat kumulatif: kandidat yang sudah maju tetap dihitung
// pada tahap sebelumnya.
const SHORTLISTED_STAGES = new Set([
  "Shortlisted",
  "Siap Diundang",
  "Diundang",
  "Diterima",
]);
const READY_STAGES = new Set(["Siap Diundang", "Diundang", "Diterima"]);
const INTERVIEW_STAGES = new Set(["Diundang", "Diterima"]);
const HIRED_STAGES = new Set(["Diterima"]);

const STAGE_BADGE: Record<string, string> = {
  "Baru Masuk": "border-slate-200 bg-slate-50 text-slate-700",
  Shortlisted: "border-blue-200 bg-blue-50 text-blue-700",
  "Siap Diundang": "border-amber-200 bg-amber-50 text-amber-700",
  Diundang: "border-indigo-200 bg-indigo-50 text-indigo-700",
  Diterima: "border-emerald-200 bg-emerald-50 text-emerald-700",
  Ditolak: "border-rose-200 bg-rose-50 text-rose-700",
};

const JOB_STATUS: Record<
  string,
  { label: string; className: string; dot: string }
> = {
  PUBLISHED: {
    label: "Aktif",
    className: "border-emerald-200 bg-emerald-50 text-emerald-700",
    dot: "bg-emerald-500",
  },
  DRAFT: {
    label: "Draf",
    className: "border-slate-200 bg-slate-50 text-slate-600",
    dot: "bg-slate-400",
  },
  CLOSED: {
    label: "Ditutup",
    className: "border-rose-200 bg-rose-50 text-rose-700",
    dot: "bg-rose-500",
  },
};

const DAY_MS = 24 * 60 * 60 * 1000;

function periodStart(period: PeriodKey): number {
  const now = new Date();
  if (period === "Tahun Ini") {
    return new Date(now.getFullYear(), 0, 1).getTime();
  }
  const days = period === "7 Hari" ? 7 : period === "30 Hari" ? 30 : 90;
  return now.getTime() - days * DAY_MS;
}

function initials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() ?? "")
    .join("");
}

function timeAgo(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime();
  const minutes = Math.floor(diff / 60000);
  if (minutes < 1) return "Baru saja";
  if (minutes < 60) return `${minutes} menit lalu`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} jam lalu`;
  const days = Math.floor(hours / 24);
  if (days < 30) return `${days} hari lalu`;
  return `${Math.floor(days / 30)} bulan lalu`;
}

function average(values: number[]): number | null {
  if (values.length === 0) return null;
  return values.reduce((sum, value) => sum + value, 0) / values.length;
}

async function fetchStats(): Promise<RecruitmentStats> {
  const res = await fetch("/api/company/recruitment-stats", {
    cache: "no-store",
  });
  const data = (await res.json().catch(() => null)) as
    | (RecruitmentStats & { error?: string })
    | null;
  if (!res.ok) throw new Error(data?.error || "Gagal memuat statistik.");
  return { jobs: data?.jobs ?? [], applications: data?.applications ?? [] };
}

export default function StatistikRekrutmenPage() {
  const [period, setPeriod] = useState<PeriodKey>("30 Hari");
  const [search, setSearch] = useState("");
  const [jobs, setJobs] = useState<RecruitmentJobRow[]>([]);
  const [applications, setApplications] = useState<RecruitmentApplicationRow[]>(
    []
  );
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchStats();
      setJobs(data.jobs);
      setApplications(data.applications);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Terjadi kesalahan.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    fetchStats()
      .then((data) => {
        if (!active) return;
        setJobs(data.jobs);
        setApplications(data.applications);
      })
      .catch((err) => {
        if (!active) return;
        setError(err instanceof Error ? err.message : "Terjadi kesalahan.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  // Lamaran yang masuk pada periode terpilih.
  const periodApps = useMemo(() => {
    const start = periodStart(period);
    return applications.filter(
      (app) => new Date(app.appliedAt).getTime() >= start
    );
  }, [applications, period]);

  const totalApplicants = periodApps.length;
  const shortlistedCount = periodApps.filter((a) =>
    SHORTLISTED_STAGES.has(a.status)
  ).length;
  const readyCount = periodApps.filter((a) =>
    READY_STAGES.has(a.status)
  ).length;
  const invitedCount = periodApps.filter((a) =>
    INTERVIEW_STAGES.has(a.status)
  ).length;
  const hiredCount = periodApps.filter((a) => HIRED_STAGES.has(a.status)).length;

  const conversionRate =
    totalApplicants > 0 ? ((invitedCount / totalApplicants) * 100).toFixed(1) : "0.0";

  const avgTimeToHire = useMemo(() => {
    const hired = periodApps.filter((a) => HIRED_STAGES.has(a.status));
    const avg = average(
      hired.map(
        (a) =>
          (new Date(a.updatedAt).getTime() - new Date(a.appliedAt).getTime()) /
          DAY_MS
      )
    );
    return avg === null ? null : Math.max(1, Math.round(avg));
  }, [periodApps]);

  const highMatchCount = periodApps.filter((a) => a.matchScore >= 70).length;
  const aiAccuracy =
    totalApplicants > 0
      ? Math.round((highMatchCount / totalApplicants) * 100)
      : 0;
  const activeJobCount = jobs.filter((job) => job.status === "PUBLISHED").length;

  const stats = [
    {
      title: "Total Pelamar Masuk",
      value: `${totalApplicants}`,
      sub: `${activeJobCount} lowongan aktif`,
      dotColor: "bg-indigo-400",
      heights: [2, 3, 4, 3, 5, 4, 5, 3, 5],
    },
    {
      title: "Konversi ke Wawancara",
      value: `${conversionRate}%`,
      sub: `${invitedCount} kandidat diundang`,
      dotColor: "bg-blue-500",
      heights: [3, 2, 4, 4, 3, 5, 4, 5, 4],
    },
    {
      title: "Rata-rata Time to Hire",
      value: avgTimeToHire === null ? "—" : `${avgTimeToHire} Hari`,
      sub:
        hiredCount > 0
          ? `Dari ${hiredCount} kandidat diterima`
          : "Belum ada kandidat diterima",
      dotColor: "bg-emerald-400",
      heights: [4, 3, 3, 4, 2, 3, 2, 3, 2],
    },
    {
      title: "Akurasi AI Talent Match",
      value: `${aiAccuracy}%`,
      sub: `${highMatchCount} kandidat skor ≥70`,
      dotColor: "bg-amber-400",
      heights: [3, 4, 4, 5, 4, 5, 4, 5, 5],
    },
  ];

  const funnel = [
    { label: "Baru Masuk", count: totalApplicants, color: "bg-slate-800" },
    { label: "Shortlisted HRD", count: shortlistedCount, color: "bg-blue-600" },
    { label: "Siap Diundang", count: readyCount, color: "bg-sky-500" },
    { label: "Diundang Wawancara", count: invitedCount, color: "bg-indigo-500" },
    { label: "Diterima (Hired)", count: hiredCount, color: "bg-emerald-500" },
  ].map((stage) => ({
    ...stage,
    pct:
      totalApplicants > 0
        ? Math.round((stage.count / totalApplicants) * 100)
        : 0,
  }));

  const scoreBuckets = [
    {
      label: "Sangat Cocok",
      desc: "Skor AI 80–100, prioritas wawancara",
      badge: "Prioritas",
      count: periodApps.filter((a) => a.matchScore >= 80).length,
    },
    {
      label: "Cukup Cocok",
      desc: "Skor AI 50–79, layak dipertimbangkan",
      badge: "Pertimbangkan",
      count: periodApps.filter(
        (a) => a.matchScore >= 50 && a.matchScore < 80
      ).length,
    },
    {
      label: "Kurang Cocok",
      desc: "Skor AI di bawah 50, perlu review manual",
      badge: "Perlu Review",
      count: periodApps.filter((a) => a.matchScore < 50).length,
    },
  ].map((bucket) => ({
    ...bucket,
    share:
      totalApplicants > 0
        ? Math.round((bucket.count / totalApplicants) * 100)
        : 0,
  }));

  // Rekap performa tiap lowongan (dibatasi periode & pencarian).
  const jobRows = useMemo(() => {
    const q = search.trim().toLowerCase();
    return jobs
      .map((job) => {
        const apps = periodApps.filter((app) => app.jobId === job.id);
        const hired = apps.filter((app) => HIRED_STAGES.has(app.status));
        const avg = average(hired.map(
          (app) =>
            (new Date(app.updatedAt).getTime() - new Date(app.appliedAt).getTime()) /
            DAY_MS
        ));
        const avgScore = average(apps.map((app) => app.matchScore));
        return {
          id: job.id,
          title: job.title,
          location: job.location,
          workplace: job.workplace,
          status: job.status,
          applicants: apps.length,
          shortlisted: apps.filter((app) => SHORTLISTED_STAGES.has(app.status)).length,
          invited: apps.filter((app) => INTERVIEW_STAGES.has(app.status)).length,
          hired: hired.length,
          avgMatch: avgScore === null ? 0 : Math.round(avgScore),
          timeToHireDays: avg === null ? null : Math.max(1, Math.round(avg)),
        };
      })
      .filter(
        (row) =>
          !q ||
          row.title.toLowerCase().includes(q) ||
          row.location.toLowerCase().includes(q)
      );
  }, [jobs, periodApps, search]);

  const recentPipeline = useMemo(
    () =>
      [...periodApps]
        .sort(
          (a, b) =>
            new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
        )
        .slice(0, 8),
    [periodApps]
  );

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
            {PERIOD_OPTIONS.map((item) => {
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
            })}
          </div>
        </header>

        {loading ? (
          <div className="mt-6 space-y-6">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
              {Array.from({ length: 4 }).map((_, idx) => (
                <div
                  key={idx}
                  className="h-32 animate-pulse rounded-2xl border border-slate-200/80 bg-white"
                />
              ))}
            </div>
            <div className="h-64 animate-pulse rounded-3xl border border-slate-200/80 bg-white" />
          </div>
        ) : error ? (
          <div className="mt-6 rounded-3xl border border-red-200 bg-red-50 p-10 text-center">
            <p className="font-display text-base font-bold text-red-700">
              Gagal memuat statistik
            </p>
            <p className="mt-1 text-xs text-red-600 sm:text-sm">{error}</p>
            <button
              type="button"
              onClick={() => void load()}
              className="mt-4 cursor-pointer rounded-full bg-slate-900 px-5 py-2 text-xs font-semibold text-white hover:bg-blue-600"
            >
              Coba Lagi
            </button>
          </div>
        ) : (
          <>
            {/* Summary Strip (4 KPI Cards) */}
            <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
              {stats.map((stat) => (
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

            {/* Funnel Seleksi & Distribusi Skor AI */}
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
                  {funnel.map((stage) => (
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
                  Distribusi Skor AI
                </h2>
                <p className="mt-0.5 text-xs text-slate-500">
                  Sebaran skor AI Talent Matching pelamar periode {period}.
                </p>

                <div className="mt-5 space-y-3">
                  {scoreBuckets.map((bucket) => (
                    <div
                      key={bucket.label}
                      className="rounded-2xl border border-slate-100 bg-slate-50/70 p-4"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <p className="font-display text-sm font-bold text-slate-900">
                          {bucket.label}
                        </p>
                        <div className="flex items-center gap-2">
                          <span className="rounded-full border border-blue-200 bg-blue-50 px-2 py-0.5 text-[10px] font-semibold text-blue-700">
                            {bucket.badge}
                          </span>
                          <span className="font-display text-sm font-bold text-blue-600 tabular-nums">
                            {bucket.share}%
                          </span>
                        </div>
                      </div>
                      <p className="mt-1 text-xs text-slate-500">
                        {bucket.desc} · {bucket.count} pelamar
                      </p>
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
                    Ringkasan jumlah pelamar, tingkat konversi, kecepatan
                    seleksi, dan rata-rata skor AI.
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
                    {jobRows.length === 0 ? (
                      <tr>
                        <td
                          colSpan={8}
                          className="px-6 py-10 text-center text-slate-500"
                        >
                          Belum ada lowongan yang cocok dengan pencarian.
                        </td>
                      </tr>
                    ) : (
                      jobRows.map((row) => {
                        const badge =
                          JOB_STATUS[row.status] ?? JOB_STATUS.DRAFT;
                        return (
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
                              <span
                                className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${badge.className}`}
                              >
                                <span
                                  className={`h-1.5 w-1.5 rounded-full ${badge.dot}`}
                                />
                                {badge.label}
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
                              {row.timeToHireDays === null
                                ? "—"
                                : `${row.timeToHireDays} hari`}
                            </td>
                          </tr>
                        );
                      })
                    )}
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
                    {recentPipeline.length === 0 ? (
                      <tr>
                        <td
                          colSpan={6}
                          className="px-6 py-10 text-center text-slate-500"
                        >
                          Belum ada aktivitas pipeline pada periode {period}.
                        </td>
                      </tr>
                    ) : (
                      recentPipeline.map((item) => (
                        <tr
                          key={item.id}
                          className="transition-colors hover:bg-blue-50/35"
                        >
                          <td className="px-6 py-4">
                            <div className="flex items-center gap-3">
                              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-blue-50 font-display text-[11px] font-bold text-blue-700">
                                {initials(item.applicantName)}
                              </span>
                              <span className="font-display text-sm font-bold text-slate-900">
                                {item.applicantName}
                              </span>
                            </div>
                          </td>
                          <td className="px-4 py-4 font-medium text-slate-700">
                            {item.jobTitle}
                          </td>
                          <td className="px-4 py-4">
                            <span className="font-bold text-blue-600 tabular-nums">
                              ★ {item.matchScore}%
                            </span>
                          </td>
                          <td className="px-4 py-4">
                            <span
                              className={`inline-flex rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${
                                STAGE_BADGE[item.status] ??
                                "border-slate-200 bg-slate-50 text-slate-700"
                              }`}
                            >
                              {item.status}
                            </span>
                          </td>
                          <td className="px-4 py-4 text-slate-500">
                            {timeAgo(item.updatedAt)}
                          </td>
                          <td className="px-6 py-4 text-right">
                            <Link
                              href={`/perusahaan/kandidat/${item.id}`}
                              className="inline-flex items-center rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-[11px] font-semibold text-slate-700 transition-colors hover:border-blue-300 hover:text-blue-600"
                            >
                              Tinjau
                            </Link>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </section>
          </>
        )}
      </div>
    </div>
  );
}
