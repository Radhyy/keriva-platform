"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import { CompanySidebar } from "@/components/CompanySidebar";
import { AlertDialog } from "@/components/AlertDialog";
import { KerivaLoader } from "@/components/KerivaLoader";

type JobStatus = "Aktif" | "Draf" | "Ditutup";
type RawJobStatus = "DRAFT" | "PUBLISHED" | "CLOSED";
type JobsStatus = "loading" | "ready" | "unauthenticated" | "error";

type CompanyJob = {
  id: string;
  title: string;
  location: string;
  workplace: string;
  workType: string;
  salary: string;
  status: JobStatus;
  rawStatus: RawJobStatus;
  applicants: number;
  strongMatches: number;
  avgMatch: number;
  postedAt: string;
  source: "AI Job Decomposer" | "Manual";
};

// Bentuk data yang dikirim GET /api/jobs
type ApiJob = {
  id: string;
  title: string;
  location: string;
  status: string;
  workplaceOption: string | null;
  workType: string | null;
  currency: string | null;
  payMin: string | null;
  payMax: string | null;
  showPay: boolean;
  roles: unknown[];
  createdAt: string;
  publishedAt: string | null;
};

const STATUS_LABELS: Record<RawJobStatus, JobStatus> = {
  PUBLISHED: "Aktif",
  DRAFT: "Draf",
  CLOSED: "Ditutup",
};

function toRawStatus(value: string): RawJobStatus {
  if (value === "PUBLISHED" || value === "CLOSED") return value;
  return "DRAFT";
}

function relativeTime(iso: string): string {
  const diffDays = Math.floor(
    (Date.now() - new Date(iso).getTime()) / 86_400_000
  );
  if (diffDays <= 0) return "Hari ini";
  if (diffDays === 1) return "1 hari yang lalu";
  if (diffDays < 7) return `${diffDays} hari yang lalu`;
  const weeks = Math.floor(diffDays / 7);
  if (weeks < 5) return `${weeks} minggu yang lalu`;
  return `${Math.floor(diffDays / 30)} bulan yang lalu`;
}

function formatSalary(job: ApiJob): string {
  if (!job.showPay) return "Gaji disembunyikan";
  const range = [job.payMin, job.payMax].filter(Boolean).join(" – ");
  if (!range) return "Gaji belum diisi";
  return [job.currency, range].filter(Boolean).join(" ");
}

function toCompanyJob(job: ApiJob): CompanyJob {
  const rawStatus = toRawStatus(job.status);
  return {
    id: job.id,
    title: job.title,
    location: job.location,
    workplace: job.workplaceOption ?? "On-site",
    workType: job.workType ?? "Full-time",
    salary: formatSalary(job),
    status: STATUS_LABELS[rawStatus],
    rawStatus,
    applicants: 0,
    strongMatches: 0,
    avgMatch: 0,
    postedAt: rawStatus === "DRAFT" ? "Disimpan sebagai draf" : relativeTime(job.publishedAt ?? job.createdAt),
    source: job.roles.length > 0 ? "AI Job Decomposer" : "Manual",
  };
}

const STATUS_FILTERS: Array<"Semua" | JobStatus> = [
  "Semua",
  "Aktif",
  "Draf",
  "Ditutup",
];

export default function LowonganSayaPage() {
  const [jobs, setJobs] = useState<CompanyJob[]>([]);
  const [status, setStatus] = useState<JobsStatus>("loading");
  const [actionError, setActionError] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"Semua" | JobStatus>(
    "Semua"
  );

  // Pemuatan awal: setState dipanggil di dalam callback `.then`.
  const applyResponse = useCallback(async (response: Response) => {
    if (response.status === 401) {
      setStatus("unauthenticated");
      return;
    }
    const data = (await response.json().catch(() => ({}))) as {
      jobs?: ApiJob[];
    };
    if (!response.ok || !data.jobs) {
      setStatus("error");
      return;
    }
    setJobs(data.jobs.map(toCompanyJob));
    setStatus("ready");
  }, []);

  const loadJobs = useCallback(() => {
    fetch("/api/jobs", { cache: "no-store" })
      .then(applyResponse)
      .catch(() => setStatus("error"));
  }, [applyResponse]);

  useEffect(() => {
    loadJobs();
  }, [loadJobs]);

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

  const [alertState, setAlertState] = useState<
    | { kind: "delete"; job: CompanyJob }
    | { kind: "close-warning"; job: CompanyJob }
    | { kind: "success"; title: string; description: string }
    | null
  >(null);
  const [alertBusy, setAlertBusy] = useState(false);

  /** Buka/tutup lowongan (PATCH /api/jobs/[id]). */
  const toggleStatus = async (id: string) => {
    const job = jobs.find((item) => item.id === id);
    if (!job) return;

    const nextStatus: RawJobStatus =
      job.rawStatus === "PUBLISHED" ? "CLOSED" : "PUBLISHED";
    setActionError(null);

    try {
      const response = await fetch(`/api/jobs/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: nextStatus }),
      });
      const data = (await response.json().catch(() => ({}))) as {
        error?: string;
      };
      if (!response.ok) {
        setActionError(data.error ?? "Gagal mengubah status lowongan.");
        return;
      }
      setJobs((prev) =>
        prev.map((item) =>
          item.id === id
            ? {
                ...item,
                rawStatus: nextStatus,
                status: STATUS_LABELS[nextStatus],
              }
            : item
        )
      );
    } catch {
      setActionError("Tidak dapat terhubung ke server.");
    }
  };

  /** Hapus lowongan (DELETE /api/jobs/[id]). */
  const deleteJob = async (id: string) => {
    setActionError(null);
    try {
      const response = await fetch(`/api/jobs/${id}`, { method: "DELETE" });
      if (!response.ok) {
        const data = (await response.json().catch(() => ({}))) as {
          error?: string;
        };
        setActionError(data.error ?? "Gagal menghapus lowongan.");
        return;
      }
      setJobs((prev) => prev.filter((item) => item.id !== id));
    } catch {
      setActionError("Tidak dapat terhubung ke server.");
    }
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
              sub: "Seluruh lowongan tersimpan",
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
              sub: "Belum ada pelamar",
              dotColor: "bg-emerald-400",
              heights: [2, 3, 5, 4, 2, 3, 4, 3, 5],
            },
            {
              title: "Kandidat Kuat AI",
              value: `${totalStrong}`,
              sub: "Belum tersedia",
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
                  <span className="font-display text-2xl font-bold tracking-tight text-slate-900">
                    {stat.value}
                  </span>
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
            {STATUS_FILTERS.map((statusOption) => {
              const active = statusFilter === statusOption;
              return (
                <button
                  key={statusOption}
                  type="button"
                  onClick={() => setStatusFilter(statusOption)}
                  className={`cursor-pointer rounded-full border px-4 py-1.5 text-xs font-semibold transition-all ${
                    active
                      ? "border-slate-900 bg-slate-900 text-white"
                      : "border-slate-200 bg-white text-slate-600 hover:border-blue-300 hover:text-blue-600"
                  }`}
                >
                  {statusOption}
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

        {actionError && (
          <div
            role="alert"
            className="mt-6 rounded-2xl border border-red-100 bg-red-50 px-4 py-3 text-xs font-medium text-red-600"
          >
            {actionError}
          </div>
        )}

        {/* Daftar Lowongan */}
        <div className="mt-6 space-y-4">
          {status === "loading" && (
            <div className="rounded-3xl border border-slate-200/80 bg-white p-10">
              <KerivaLoader label="Memuat lowongan..." />
            </div>
          )}

          {status === "unauthenticated" && (
            <div className="rounded-3xl border border-dashed border-slate-200 bg-white p-10 text-center">
              <p className="font-display text-base font-bold text-slate-800">
                Masuk ke portal perusahaan untuk melihat lowongan Anda
              </p>
              <Link
                href="/perusahaan/login"
                className="mt-3 inline-block text-xs font-semibold text-blue-600 hover:underline"
              >
                Masuk ke portal perusahaan
              </Link>
            </div>
          )}

          {status === "error" && (
            <div className="rounded-3xl border border-dashed border-red-200 bg-white p-10 text-center">
              <p className="font-display text-base font-bold text-slate-800">
                Gagal memuat daftar lowongan
              </p>
              <button
                type="button"
                onClick={loadJobs}
                className="mt-3 cursor-pointer text-xs font-semibold text-blue-600 hover:underline"
              >
                Coba lagi
              </button>
            </div>
          )}

          {status === "ready" && filteredJobs.length === 0 ? (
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
          ) : null}

          {status === "ready" &&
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
                      onClick={() =>
                        job.status === "Aktif"
                          ? setAlertState({ kind: "close-warning", job })
                          : void toggleStatus(job.id)
                      }
                      className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition-all hover:border-amber-300 hover:bg-amber-50/70 hover:text-amber-700 active:scale-95"
                    >
                      {job.status === "Aktif" ? (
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
                          <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                          <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                        </svg>
                      ) : (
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
                          <circle cx="12" cy="12" r="10" />
                          <path d="m9 12 2 2 4-4" />
                        </svg>
                      )}
                      <span>{job.status === "Aktif" ? "Tutup" : "Aktifkan"}</span>
                    </button>
                    <Link
                      href={`/perusahaan/lowongan-saya/${job.id}/edit`}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-blue-200 bg-blue-50 px-3.5 py-2 text-xs font-semibold text-blue-700 transition-all hover:border-blue-600 hover:bg-blue-600 hover:text-white active:scale-95"
                    >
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
                        <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
                        <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
                      </svg>
                      <span>Edit</span>
                    </Link>
                    <button
                      type="button"
                      onClick={() => setAlertState({ kind: "delete", job })}
                      className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2 text-xs font-semibold text-rose-600 transition-all hover:border-rose-600 hover:bg-rose-600 hover:text-white active:scale-95"
                    >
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
                        <polyline points="3 6 5 6 21 6" />
                        <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                      </svg>
                      <span>Hapus</span>
                    </button>
                  </div>
                </div>
              </article>
            ))}
        </div>
      </div>

      <AlertDialog
        open={alertState !== null}
        variant={
          alertState?.kind === "delete"
            ? "delete"
            : alertState?.kind === "close-warning"
              ? "warning"
              : "success"
        }
        title={
          alertState?.kind === "delete"
            ? "Hapus Lowongan?"
            : alertState?.kind === "close-warning"
              ? "Tutup Lowongan?"
              : (alertState?.title ?? "")
        }
        description={
          alertState?.kind === "delete"
            ? `Lowongan "${alertState.job.title}" beserta seluruh data pelamarnya akan dihapus permanen.`
            : alertState?.kind === "close-warning"
              ? `Lowongan "${alertState.job.title}" akan ditutup sementara dan tidak lagi menerima lamaran baru.`
              : (alertState?.description ?? "")
        }
        confirmLabel={
          alertState?.kind === "delete"
            ? "Ya, Hapus"
            : alertState?.kind === "close-warning"
              ? "Ya, Tutup"
              : "Oke, Mengerti"
        }
        busy={alertBusy}
        onCancel={
          alertState?.kind === "success"
            ? undefined
            : () => setAlertState(null)
        }
        onConfirm={async () => {
          if (!alertState) return;
          if (alertState.kind === "success") {
            setAlertState(null);
            return;
          }
          setAlertBusy(true);
          if (alertState.kind === "delete") {
            await deleteJob(alertState.job.id);
            setAlertBusy(false);
            setAlertState({
              kind: "success",
              title: "Lowongan Dihapus",
              description: `Lowongan "${alertState.job.title}" berhasil dihapus dari daftar.`,
            });
          } else if (alertState.kind === "close-warning") {
            await toggleStatus(alertState.job.id);
            setAlertBusy(false);
            setAlertState({
              kind: "success",
              title: "Lowongan Ditutup",
              description: `Status lowongan "${alertState.job.title}" berhasil diubah menjadi Ditutup.`,
            });
          }
        }}
      />
    </div>
  );
}
