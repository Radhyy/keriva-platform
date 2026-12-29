"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import { relativeTimeId } from "@/lib/jobFormat";

type ApplicationStageKey =
  | "submitted"
  | "reviewed"
  | "shortlisted"
  | "interview"
  | "offer"
  | "rejected";

interface TimelineEvent {
  stage: string;
  description: string;
  timestamp: string;
  done: boolean;
  current?: boolean;
}

interface ApplicationItem {
  id: string;
  jobId: string;
  jobTitle: string;
  company: string;
  companyInitials: string;
  companyLogoUrl: string | null;
  companyColor: string;
  location: string;
  workMode: string;
  jobType: string;
  salaryRange: string;
  appliedAt: string;
  lastUpdated: string;
  stage: ApplicationStageKey;
  matchScore: number;
  cvUsed: string;
  liveNote: string;
  timeline: TimelineEvent[];
}

/** Bentuk data dari GET /api/my-applications. */
interface ApiApplication {
  id: string;
  jobId: string;
  jobTitle: string;
  company: string;
  companyLogoUrl: string | null;
  location: string;
  workMode: string | null;
  jobType: string | null;
  salaryRange: string | null;
  status: string;
  matchScore: number;
  cvFileName: string;
  coverLetter: string | null;
  appliedAt: string;
  updatedAt: string;
}

const STAGE_META: Record<
  ApplicationStageKey,
  {
    label: string;
    pillClass: string;
    dotClass: string;
    stepIndex: number;
  }
> = {
  submitted: {
    label: "Terkirim",
    pillClass: "border-slate-200 bg-slate-50 text-slate-700",
    dotClass: "bg-slate-400",
    stepIndex: 0,
  },
  reviewed: {
    label: "Ditinjau HR",
    pillClass: "border-sky-200 bg-sky-50 text-sky-700",
    dotClass: "bg-sky-500",
    stepIndex: 1,
  },
  shortlisted: {
    label: "Shortlisted",
    pillClass: "border-blue-200 bg-blue-50 text-blue-700",
    dotClass: "bg-blue-600",
    stepIndex: 2,
  },
  interview: {
    label: "Diundang Wawancara",
    pillClass: "border-amber-200 bg-amber-50 text-amber-700",
    dotClass: "bg-amber-500",
    stepIndex: 3,
  },
  offer: {
    label: "Diterima",
    pillClass: "border-emerald-200 bg-emerald-50 text-emerald-700",
    dotClass: "bg-emerald-500",
    stepIndex: 4,
  },
  rejected: {
    label: "Belum Sesuai",
    pillClass: "border-rose-200 bg-rose-50 text-rose-700",
    dotClass: "bg-rose-500",
    stepIndex: 4,
  },
};

const PIPELINE_STEPS = [
  "Terkirim",
  "Ditinjau HR",
  "Shortlisted",
  "Wawancara",
  "Keputusan",
];

/** Pemetaan status seleksi di database ke tahap tampilan. */
const STATUS_TO_STAGE: Record<string, ApplicationStageKey> = {
  "Baru Masuk": "submitted",
  Shortlisted: "shortlisted",
  "Siap Diundang": "shortlisted",
  Diundang: "interview",
  Diterima: "offer",
  Ditolak: "rejected",
};

/** Jumlah langkah pipeline yang sudah tercapai untuk tiap tahap. */
const STAGE_REACHED: Record<ApplicationStageKey, number> = {
  submitted: 1,
  reviewed: 2,
  shortlisted: 3,
  interview: 4,
  offer: 5,
  rejected: 5,
};

const STATUS_NOTE: Record<string, string> = {
  "Baru Masuk": "Lamaran Anda sudah masuk dan menunggu ditinjau tim HR.",
  Shortlisted: "Anda masuk daftar kandidat prioritas yang dipertimbangkan.",
  "Siap Diundang": "Anda lolos seleksi awal dan bersiap diundang wawancara.",
  Diundang: "Tim rekrutmen mengirim undangan wawancara untuk Anda.",
  Diterima: "Selamat! Perusahaan mengirimkan penawaran kerja untuk Anda.",
  Ditolak:
    "Posisi ini telah diisi kandidat lain. Tetap pantau lowongan serupa lainnya.",
};

const TIMELINE_STEPS = [
  "Lamaran Terkirim",
  "Ditinjau HR",
  "Shortlisted",
  "Undangan Wawancara",
  "Keputusan Akhir",
];

const TIMELINE_DESCRIPTIONS = [
  "Lamaran & dokumen berhasil dikirim ke perusahaan.",
  "Tim rekrutmen meninjau berkas dan pengalaman Anda.",
  "Profil Anda masuk daftar kandidat yang dipertimbangkan.",
  "Perusahaan mengirim undangan sesi wawancara.",
  "Hasil akhir seleksi dari perusahaan.",
];

const COMPANY_COLORS = [
  "bg-blue-600",
  "bg-slate-900",
  "bg-indigo-600",
  "bg-sky-600",
  "bg-teal-600",
  "bg-rose-600",
  "bg-amber-600",
];

/** Ambil maksimal dua huruf awal dari nama perusahaan. */
function initials(name: string): string {
  return (
    name
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() ?? "")
      .join("") || "P"
  );
}

/** Warna avatar stabil berdasarkan nama perusahaan. */
function colorFor(seed: string): string {
  let hash = 0;
  for (let i = 0; i < seed.length; i += 1) {
    hash = (hash * 31 + seed.charCodeAt(i)) >>> 0;
  }
  return COMPANY_COLORS[hash % COMPANY_COLORS.length];
}

function formatDateId(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleDateString("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function formatDateTimeId(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  const day = date.toLocaleDateString("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
  const time = date.toLocaleTimeString("id-ID", {
    hour: "2-digit",
    minute: "2-digit",
  });
  return `${day}, ${time} WIB`;
}

function currentClock(): string {
  const now = new Date();
  const hh = String(now.getHours()).padStart(2, "0");
  const mm = String(now.getMinutes()).padStart(2, "0");
  return `${hh}:${mm} WIB`;
}

function buildTimeline(
  stage: ApplicationStageKey,
  appliedAtIso: string,
  updatedAtIso: string
): TimelineEvent[] {
  const currentIdx = STAGE_REACHED[stage] - 1;
  return TIMELINE_STEPS.map((label, idx) => {
    const done = idx <= currentIdx;
    const current = idx === currentIdx;
    let timestamp = "";
    if (done && idx === 0) timestamp = formatDateTimeId(appliedAtIso);
    else if (done && current) timestamp = formatDateTimeId(updatedAtIso);

    let description = TIMELINE_DESCRIPTIONS[idx];
    if (stage === "rejected" && idx === TIMELINE_STEPS.length - 1) {
      description = "Perusahaan memilih kandidat lain untuk posisi ini.";
    }

    return {
      stage: label,
      description,
      timestamp,
      done,
      current: current || undefined,
    };
  });
}

function toItem(app: ApiApplication): ApplicationItem {
  const stage = STATUS_TO_STAGE[app.status] ?? "submitted";
  const company = app.company || "Perusahaan";
  return {
    id: app.id,
    jobId: app.jobId,
    jobTitle: app.jobTitle,
    company,
    companyInitials: initials(company),
    companyLogoUrl: app.companyLogoUrl,
    companyColor: colorFor(company),
    location: app.location || "-",
    workMode: app.workMode || "-",
    jobType: app.jobType || "-",
    salaryRange: app.salaryRange || "Tidak disebutkan",
    appliedAt: formatDateId(app.appliedAt),
    lastUpdated: relativeTimeId(app.updatedAt) || "Baru saja",
    stage,
    matchScore: app.matchScore,
    cvUsed: app.cvFileName || "CV Profil Keriva (ATS)",
    liveNote: STATUS_NOTE[app.status] ?? "Status lamaran Anda diperbarui.",
    timeline: buildTimeline(stage, app.appliedAt, app.updatedAt),
  };
}

type FilterKey = "all" | ApplicationStageKey;

type LoadStatus = "loading" | "ready" | "unauthenticated" | "error";

export function MyApplicationsView({
  compact = false,
}: {
  compact?: boolean;
}) {
  const [applications, setApplications] = useState<ApplicationItem[]>([]);
  const [loadStatus, setLoadStatus] = useState<LoadStatus>("loading");
  const [filter, setFilter] = useState<FilterKey>("all");
  const [search, setSearch] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [isSyncing, setIsSyncing] = useState(false);
  const [lastSyncedAt, setLastSyncedAt] = useState(currentClock());

  const load = useCallback(async (viaButton = false) => {
    if (viaButton) setIsSyncing(true);
    try {
      const res = await fetch("/api/my-applications", { cache: "no-store" });
      if (res.status === 401) {
        setApplications([]);
        setLoadStatus("unauthenticated");
        return;
      }
      const data = (await res.json().catch(() => null)) as {
        applications?: ApiApplication[];
      } | null;
      if (!res.ok || !data) {
        setLoadStatus("error");
        return;
      }
      const items = (data.applications ?? []).map(toItem);
      setApplications(items);
      setSelectedId((prev) =>
        prev && items.some((item) => item.id === prev)
          ? prev
          : (items[0]?.id ?? null)
      );
      setLoadStatus("ready");
      setLastSyncedAt(currentClock());
    } catch {
      setLoadStatus("error");
    } finally {
      if (viaButton) setIsSyncing(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  // Perbarui indikator waktu sinkronisasi secara berkala.
  useEffect(() => {
    const timer = setInterval(() => setLastSyncedAt(currentClock()), 60000);
    return () => clearInterval(timer);
  }, []);

  const counts = useMemo(() => {
    const map: Record<FilterKey, number> = {
      all: applications.length,
      submitted: 0,
      reviewed: 0,
      shortlisted: 0,
      interview: 0,
      offer: 0,
      rejected: 0,
    };
    for (const item of applications) {
      map[item.stage] += 1;
    }
    return map;
  }, [applications]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return applications.filter((item) => {
      if (filter !== "all" && item.stage !== filter) return false;
      if (!q) return true;
      return (
        item.jobTitle.toLowerCase().includes(q) ||
        item.company.toLowerCase().includes(q) ||
        item.location.toLowerCase().includes(q)
      );
    });
  }, [applications, filter, search]);

  const selectedApp = useMemo(
    () =>
      filtered.find((item) => item.id === selectedId) ?? filtered[0] ?? null,
    [filtered, selectedId]
  );

  const inProgressCount =
    counts.submitted + counts.reviewed + counts.shortlisted;

  if (loadStatus === "unauthenticated") {
    return (
      <div className="rounded-2xl border border-dashed border-slate-200 bg-white p-10 text-center">
        <p className="font-display text-base font-bold text-slate-900">
          Masuk untuk melihat lamaranmu
        </p>
        <p className="mt-1 text-xs text-slate-500">
          Kamu perlu masuk terlebih dahulu untuk memantau lamaran yang telah
          dikirim.
        </p>
        <Link
          href="/login"
          className="mt-5 inline-flex items-center rounded-full bg-blue-600 px-6 py-2.5 text-xs font-semibold text-white shadow-sm shadow-blue-600/20 transition-colors hover:bg-blue-700"
        >
          Masuk / Daftar
        </Link>
      </div>
    );
  }

  if (loadStatus === "loading") {
    return (
      <div className="space-y-4">
        <div className="h-28 animate-pulse rounded-2xl border border-slate-200/80 bg-white" />
        <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-4">
          {[0, 1, 2, 3].map((i) => (
            <div
              key={i}
              className="h-24 animate-pulse rounded-2xl border border-slate-200/80 bg-white"
            />
          ))}
        </div>
        <div className="h-56 animate-pulse rounded-2xl border border-slate-200/80 bg-white" />
      </div>
    );
  }

  if (loadStatus === "error") {
    return (
      <div className="rounded-2xl border border-dashed border-slate-200 bg-white p-10 text-center">
        <p className="font-display text-base font-bold text-slate-900">
          Gagal memuat lamaran
        </p>
        <p className="mt-1 text-xs text-slate-500">
          Terjadi kesalahan saat mengambil data. Coba muat ulang halaman.
        </p>
        <button
          type="button"
          onClick={() => void load(true)}
          className="mt-5 inline-flex items-center rounded-full bg-blue-600 px-6 py-2.5 text-xs font-semibold text-white shadow-sm shadow-blue-600/20 transition-colors hover:bg-blue-700"
        >
          Coba Lagi
        </button>
      </div>
    );
  }

  return (
    <div className={compact ? "space-y-6" : "space-y-7"}>
      {/* Header + Live Status Bar */}
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200/80 bg-white p-5 sm:flex-row sm:items-center sm:p-6">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <h2 className="font-display text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
              Lamaran Saya
            </h2>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
              </span>
              Monitoring Real-time
            </span>
          </div>
          <p className="mt-1 text-xs text-slate-500 sm:text-sm">
            Pantau seluruh lamaran yang telah Anda kirim beserta perubahan tahap
            seleksi secara langsung.
          </p>
        </div>

        <div className="flex shrink-0 flex-col items-start gap-2 sm:items-end">
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => void load(true)}
              disabled={isSyncing}
              className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-semibold whitespace-nowrap text-slate-700 transition-colors hover:border-blue-200 hover:bg-blue-50 hover:text-blue-600 disabled:opacity-60"
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                className={`h-3.5 w-3.5 ${isSyncing ? "animate-spin text-blue-600" : ""}`}
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M21 12a9 9 0 1 1-2.64-6.36" />
                <polyline points="21 3 21 9 15 9" />
              </svg>
              <span>{isSyncing ? "Menyegarkan..." : "Segarkan Status"}</span>
            </button>
            <Link
              href="/cari-lowongan"
              className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold whitespace-nowrap text-white shadow-sm shadow-blue-600/20 transition-colors hover:bg-blue-700"
            >
              <span>+ Cari Lowongan</span>
            </Link>
          </div>
          <span className="text-[11px] font-medium text-slate-400 tabular-nums">
            Sinkron terakhir: {lastSyncedAt}
          </span>
        </div>
      </div>

      {/* Ringkasan KPI */}
      <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-4">
        {[
          {
            label: "Total Lamaran",
            value: counts.all,
            sub: "Semua posisi dilamar",
            accent: "text-slate-900",
          },
          {
            label: "Sedang Diproses",
            value: inProgressCount,
            sub: "Terkirim, Review & Shortlist",
            accent: "text-blue-600",
          },
          {
            label: "Undangan Wawancara",
            value: counts.interview,
            sub: "Butuh konfirmasi jadwal",
            accent: "text-amber-600",
          },
          {
            label: "Diterima / Offer",
            value: counts.offer,
            sub: "Penawaran kerja aktif",
            accent: "text-emerald-600",
          },
        ].map((kpi) => (
          <div
            key={kpi.label}
            className="rounded-2xl border border-slate-200/80 bg-white p-4 sm:p-5"
          >
            <p className="text-xs font-medium text-slate-500">{kpi.label}</p>
            <p
              className={`mt-2 font-display text-2xl font-bold tabular-nums ${kpi.accent}`}
            >
              {kpi.value}
            </p>
            <p className="mt-0.5 text-[11px] text-slate-400">{kpi.sub}</p>
          </div>
        ))}
      </div>

      {/* Filter & Pencarian */}
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div className="flex items-center gap-2 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {(
            [
              { key: "all", label: "Semua" },
              { key: "submitted", label: "Terkirim" },
              { key: "reviewed", label: "Ditinjau HR" },
              { key: "shortlisted", label: "Shortlisted" },
              { key: "interview", label: "Wawancara" },
              { key: "offer", label: "Diterima" },
              { key: "rejected", label: "Belum Sesuai" },
            ] as { key: FilterKey; label: string }[]
          ).map((tab) => {
            const active = filter === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => setFilter(tab.key)}
                className={`inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                  active
                    ? "bg-slate-900 text-white"
                    : "border border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:text-slate-900"
                }`}
              >
                <span>{tab.label}</span>
                <span
                  className={`rounded-full px-1.5 py-0.2 text-[10px] tabular-nums ${
                    active
                      ? "bg-white/20 text-white"
                      : "bg-slate-100 text-slate-500"
                  }`}
                >
                  {counts[tab.key]}
                </span>
              </button>
            );
          })}
        </div>

        <div className="relative w-full sm:w-64">
          <svg
            viewBox="0 0 24 24"
            fill="none"
            className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <circle cx="11" cy="11" r="7" />
            <path d="M21 21l-4.35-4.35" />
          </svg>
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari posisi atau perusahaan..."
            className="w-full rounded-xl border border-slate-200 bg-white py-2 pr-3 pl-9 text-xs text-slate-800 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none"
          />
        </div>
      </div>

      {/* Konten Utama: Daftar Lamaran + Panel Monitoring Real-time */}
      {applications.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-200 bg-white p-10 text-center">
          <p className="font-display text-base font-bold text-slate-900">
            Belum ada lamaran
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Anda belum mengirim lamaran. Mulai cari lowongan yang cocok dengan
            profilmu.
          </p>
          <Link
            href="/cari-lowongan"
            className="mt-5 inline-flex items-center rounded-full bg-blue-600 px-6 py-2.5 text-xs font-semibold text-white shadow-sm shadow-blue-600/20 transition-colors hover:bg-blue-700"
          >
            Cari Lowongan
          </Link>
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-200 bg-white p-10 text-center">
          <p className="font-display text-base font-bold text-slate-900">
            Tidak ada lamaran yang cocok
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Coba ubah filter status atau kata kunci pencarian Anda.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Kolom Kiri: Daftar Kartu Lamaran */}
          <div className="space-y-4 lg:col-span-7">
            {filtered.map((app) => {
              const meta = STAGE_META[app.stage];
              const isSelected = selectedApp?.id === app.id;
              const isRejected = app.stage === "rejected";

              return (
                <div
                  key={app.id}
                  onClick={() => setSelectedId(app.id)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      setSelectedId(app.id);
                    }
                  }}
                  className={`cursor-pointer rounded-2xl border bg-white p-5 transition-all ${
                    isSelected
                      ? "border-blue-500 ring-2 ring-blue-500/15 shadow-sm"
                      : "border-slate-200/80 hover:border-slate-300"
                  }`}
                >
                  {/* Top Row */}
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="flex items-start gap-3.5">
                      <div
                        className={`flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-xl text-xs font-bold text-white ${app.companyColor}`}
                      >
                        {app.companyLogoUrl ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={app.companyLogoUrl}
                            alt={app.company}
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          app.companyInitials
                        )}
                      </div>
                      <div>
                        <h3 className="font-display text-base font-bold text-slate-900">
                          {app.jobTitle}
                        </h3>
                        <p className="mt-0.5 text-xs font-medium text-slate-600">
                          {app.company}
                        </p>
                        <div className="mt-1.5 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[11px] text-slate-500">
                          <span>{app.location}</span>
                          <span>•</span>
                          <span>{app.workMode}</span>
                          <span>•</span>
                          <span>{app.jobType}</span>
                          <span>•</span>
                          <span className="font-semibold text-blue-600">
                            {app.matchScore}% Match
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-col items-end gap-1.5">
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-semibold ${meta.pillClass}`}
                      >
                        <span
                          className={`h-1.5 w-1.5 rounded-full ${meta.dotClass}`}
                        />
                        {meta.label}
                      </span>
                      <span className="text-[11px] text-slate-400">
                        Update {app.lastUpdated}
                      </span>
                    </div>
                  </div>

                  {/* Mini Progress Stepper */}
                  <div className="mt-4 pt-3 border-t border-slate-100">
                    <div className="grid grid-cols-5 gap-1.5">
                      {PIPELINE_STEPS.map((stepLabel, idx) => {
                        const reached = idx <= meta.stepIndex;
                        const isCurrent = idx === meta.stepIndex;
                        const barColor = isRejected
                          ? isCurrent
                            ? "bg-rose-500"
                            : reached
                              ? "bg-slate-300"
                              : "bg-slate-100"
                          : app.stage === "offer" && reached
                            ? "bg-emerald-500"
                            : reached
                              ? "bg-blue-600"
                              : "bg-slate-100";

                        return (
                          <div key={stepLabel} className="space-y-1">
                            <div
                              className={`h-1.5 w-full rounded-full transition-colors ${barColor}`}
                            />
                            <p
                              className={`truncate text-[10px] font-medium ${
                                isCurrent
                                  ? isRejected
                                    ? "text-rose-600 font-semibold"
                                    : "text-slate-900 font-semibold"
                                  : reached
                                    ? "text-slate-600"
                                    : "text-slate-400"
                              }`}
                            >
                              {stepLabel}
                            </p>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Live Update Note */}
                  <div className="mt-3.5 flex items-center justify-between gap-3 rounded-xl bg-slate-50 px-3.5 py-2.5 text-xs">
                    <p className="line-clamp-1 text-slate-600">
                      <span className="font-semibold text-slate-800">
                        Status terbaru:{" "}
                      </span>
                      {app.liveNote}
                    </p>
                    <span className="shrink-0 font-semibold text-blue-600">
                      Pantau →
                    </span>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Kolom Kanan: Panel Monitoring Real-time Detail */}
          <aside className="lg:col-span-5">
            {selectedApp && (
              <div className="sticky top-24 space-y-5 rounded-2xl border border-slate-200/80 bg-white p-5 sm:p-6">
                <div className="flex items-start justify-between gap-3 border-b border-slate-100 pb-4">
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-blue-600">
                      Pelacakan Real-time
                    </p>
                    <h3 className="mt-1 font-display text-lg font-bold text-slate-900">
                      {selectedApp.jobTitle}
                    </h3>
                    <p className="text-xs font-medium text-slate-500">
                      {selectedApp.company} • Dilamar {selectedApp.appliedAt}
                    </p>
                  </div>
                  <span
                    className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-semibold ${STAGE_META[selectedApp.stage].pillClass}`}
                  >
                    <span
                      className={`h-1.5 w-1.5 rounded-full ${STAGE_META[selectedApp.stage].dotClass}`}
                    />
                    {STAGE_META[selectedApp.stage].label}
                  </span>
                </div>

                {/* Info Dokumen & Kompensasi */}
                <div className="grid grid-cols-2 gap-3 rounded-xl border border-slate-100 bg-slate-50/70 p-3.5 text-xs">
                  <div>
                    <p className="text-[11px] text-slate-400">CV Digunakan</p>
                    <p className="mt-0.5 font-semibold text-slate-800 truncate">
                      {selectedApp.cvUsed}
                    </p>
                  </div>
                  <div>
                    <p className="text-[11px] text-slate-400">Estimasi Gaji</p>
                    <p className="mt-0.5 font-semibold text-slate-800 truncate">
                      {selectedApp.salaryRange}
                    </p>
                  </div>
                </div>

                {/* Timeline Real-time */}
                <div>
                  <h4 className="font-display text-xs font-bold uppercase tracking-wider text-slate-400">
                    Riwayat Proses Seleksi
                  </h4>
                  <ol className="mt-4 space-y-4">
                    {selectedApp.timeline.map((event, index) => {
                      const isLast = index === selectedApp.timeline.length - 1;
                      return (
                        <li key={event.stage} className="relative flex gap-3.5">
                          {!isLast && (
                            <span
                              aria-hidden="true"
                              className={`absolute top-6 left-[9px] h-[calc(100%-6px)] w-0.5 ${
                                event.done ? "bg-blue-200" : "bg-slate-100"
                              }`}
                            />
                          )}
                          <span
                            className={`relative mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border ${
                              event.current
                                ? "border-blue-600 bg-blue-600 text-white ring-4 ring-blue-100"
                                : event.done
                                  ? "border-blue-600 bg-blue-50 text-blue-600"
                                  : "border-slate-200 bg-white text-slate-300"
                            }`}
                          >
                            {event.done ? (
                              <svg
                                viewBox="0 0 24 24"
                                fill="none"
                                className="h-3 w-3"
                                stroke="currentColor"
                                strokeWidth="3"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                aria-hidden="true"
                              >
                                <polyline points="20 6 9 17 4 12" />
                              </svg>
                            ) : (
                              <span className="h-1.5 w-1.5 rounded-full bg-slate-300" />
                            )}
                          </span>
                          <div className="min-w-0 flex-1 pb-1">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <p
                                className={`text-xs font-bold ${
                                  event.done
                                    ? "text-slate-900"
                                    : "text-slate-400"
                                }`}
                              >
                                {event.stage}
                              </p>
                              <span className="text-[11px] text-slate-400 tabular-nums">
                                {event.timestamp}
                              </span>
                            </div>
                            <p
                              className={`mt-0.5 text-xs leading-relaxed ${
                                event.done
                                  ? "text-slate-600"
                                  : "text-slate-400"
                              }`}
                            >
                              {event.description}
                            </p>
                          </div>
                        </li>
                      );
                    })}
                  </ol>
                </div>

                {/* Action Footer */}
                <div className="flex items-center gap-2.5 border-t border-slate-100 pt-4">
                  <Link
                    href={`/lowongan/${selectedApp.jobId}`}
                    className="inline-flex flex-1 items-center justify-center rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-slate-700 transition-colors hover:border-blue-300 hover:text-blue-600"
                  >
                    Lihat Detail Lowongan
                  </Link>
                </div>
              </div>
            )}
          </aside>
        </div>
      )}
    </div>
  );
}
