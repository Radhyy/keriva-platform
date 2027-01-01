"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";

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

interface InvitationDetail {
  id: string;
  status: string;
  scheduleDate: string | null;
  scheduleTime: string | null;
  interviewMode: string;
  meetingLink: string | null;
  interviewerName: string | null;
  sentAt: string | null;
  respondedAt: string | null;
  candidateNote: string | null;
}

interface ApiApplicationRow {
  id: string;
  jobId: string;
  jobTitle: string;
  company: string;
  companyLogoUrl: string | null;
  location: string;
  workMode: string;
  jobType: string;
  salaryRange: string;
  status: string;
  matchScore: number;
  cvUsed: string;
  appliedAt: string;
  updatedAt: string;
  invitation: InvitationDetail | null;
}

interface ApplicationItem {
  id: string;
  jobId: string;
  jobTitle: string;
  company: string;
  companyLogoUrl: string | null;
  companyInitials: string;
  companyColor: string;
  location: string;
  workMode: string;
  jobType: string;
  salaryRange: string;
  appliedAt: string;
  lastUpdated: string;
  stage: ApplicationStageKey;
  rawStatus: string;
  matchScore: number;
  cvUsed: string;
  liveNote: string;
  invitation: InvitationDetail | null;
  timeline: TimelineEvent[];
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
    label: "Baru Masuk",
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
  "Baru Masuk",
  "Shortlisted",
  "Siap Diundang",
  "Diundang",
  "Keputusan",
];

const COMPANY_COLORS = [
  "bg-blue-600",
  "bg-slate-900",
  "bg-indigo-600",
  "bg-sky-600",
  "bg-teal-600",
];

function getInitials(name: string) {
  return (
    name
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((w) => w[0]?.toUpperCase() ?? "")
      .join("") || "KR"
  );
}

function formatDateId(iso: string) {
  return new Date(iso).toLocaleDateString("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function formatRelativeId(iso: string) {
  const diffMin = Math.max(
    0,
    Math.floor((Date.now() - new Date(iso).getTime()) / 60000)
  );
  if (diffMin < 1) return "Baru saja";
  if (diffMin < 60) return `${diffMin} menit lalu`;
  const diffHour = Math.floor(diffMin / 60);
  if (diffHour < 24) return `${diffHour} jam lalu`;
  const diffDay = Math.floor(diffHour / 24);
  return `${diffDay} hari lalu`;
}

function mapStatusToStage(status: string): ApplicationStageKey {
  switch (status) {
    case "Shortlisted":
      return "shortlisted";
    case "Siap Diundang":
      return "reviewed";
    case "Diundang":
      return "interview";
    case "Diterima":
      return "offer";
    case "Ditolak":
      return "rejected";
    default:
      return "submitted";
  }
}

function buildTimeline(row: ApiApplicationRow): TimelineEvent[] {
  const appliedLabel = formatDateId(row.appliedAt);
  const updatedLabel = formatRelativeId(row.updatedAt);
  const s = row.status;

  const isShortlisted = [
    "Shortlisted",
    "Siap Diundang",
    "Diundang",
    "Diterima",
  ].includes(s);
  const isReadyInvite = ["Siap Diundang", "Diundang", "Diterima"].includes(s);
  const isInvited = ["Diundang", "Diterima"].includes(s);
  const isDecided = s === "Diterima" || s === "Ditolak";

  return [
    {
      stage: "Lamaran Terkirim",
      description: `Dokumen ${row.cvUsed} berhasil diterima perusahaan.`,
      timestamp: appliedLabel,
      done: true,
      current: s === "Baru Masuk",
    },
    {
      stage: "Shortlisted",
      description: `Skor AI Talent Match ${row.matchScore}% — masuk daftar seleksi.`,
      timestamp: isShortlisted ? updatedLabel : "Menunggu",
      done: isShortlisted,
      current: s === "Shortlisted",
    },
    {
      stage: "Siap Diundang (Undangan AI)",
      description: "HR menyiapkan jadwal & draf undangan wawancara AI.",
      timestamp: isReadyInvite ? updatedLabel : "Menunggu",
      done: isReadyInvite,
      current: s === "Siap Diundang",
    },
    {
      stage: "Diundang Wawancara",
      description:
        row.invitation?.status === "Diterima"
          ? "Anda telah mengonfirmasi kehadiran wawancara."
          : row.invitation?.status === "Ditolak"
            ? "Anda menolak jadwal wawancara ini."
            : "Undangan wawancara telah dikirim ke email & akun Anda.",
      timestamp: row.invitation?.sentAt
        ? formatDateId(row.invitation.sentAt)
        : isInvited
          ? updatedLabel
          : "Menunggu",
      done: isInvited,
      current: s === "Diundang",
    },
    {
      stage: s === "Ditolak" ? "Belum Sesuai" : "Keputusan Akhir",
      description:
        s === "Diterima"
          ? "Selamat! Anda dinyatakan diterima oleh perusahaan."
          : s === "Ditolak"
            ? "Perusahaan memilih kandidat lain untuk posisi ini."
            : "Menunggu hasil evaluasi akhir dari perusahaan.",
      timestamp: isDecided ? updatedLabel : "Menunggu",
      done: isDecided,
      current: isDecided,
    },
  ];
}

function toApplicationItem(
  row: ApiApplicationRow,
  idx: number
): ApplicationItem {
  const stage = mapStatusToStage(row.status);
  let liveNote = "Lamaran masuk ke antrean review tim HR perusahaan.";
  if (row.status === "Shortlisted") {
    liveNote = "Profil Anda masuk daftar Shortlisted tim rekrutmen.";
  } else if (row.status === "Siap Diundang") {
    liveNote = "HR sedang menyiapkan draf undangan wawancara untuk Anda.";
  } else if (row.status === "Diundang") {
    liveNote =
      row.invitation?.status === "Diterima"
        ? "Kehadiran wawancara sudah Anda konfirmasi."
        : "Undangan wawancara aktif — silakan konfirmasi kehadiran Anda.";
  } else if (row.status === "Diterima") {
    liveNote = "Selamat! Anda dinyatakan lolos dan diterima.";
  } else if (row.status === "Ditolak") {
    liveNote = "Lamaran belum sesuai untuk posisi ini.";
  }

  return {
    id: row.id,
    jobId: row.jobId,
    jobTitle: row.jobTitle,
    company: row.company,
    companyLogoUrl: row.companyLogoUrl ?? null,
    companyInitials: getInitials(row.company),
    companyColor: COMPANY_COLORS[idx % COMPANY_COLORS.length],
    location: row.location,
    workMode: row.workMode,
    jobType: row.jobType,
    salaryRange: row.salaryRange,
    appliedAt: formatDateId(row.appliedAt),
    lastUpdated: formatRelativeId(row.updatedAt),
    stage,
    rawStatus: row.status,
    matchScore: row.matchScore,
    cvUsed: row.cvUsed,
    liveNote,
    invitation: row.invitation,
    timeline: buildTimeline(row),
  };
}

type FilterKey = "all" | ApplicationStageKey;

export function MyApplicationsView({
  compact = false,
}: {
  compact?: boolean;
}) {
  const [applications, setApplications] = useState<ApplicationItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState<FilterKey>("all");
  const [search, setSearch] = useState("");
  const [selectedId, setSelectedId] = useState<string>("");
  const [isSyncing, setIsSyncing] = useState(false);
  const [responding, setResponding] = useState<"Diterima" | "Ditolak" | null>(
    null
  );
  const [lastSyncedAt, setLastSyncedAt] = useState("--:-- WIB");

  const fetchApplications = useCallback(async (silent = false) => {
    try {
      if (!silent) setLoading(true);
      setIsSyncing(true);
      setError(null);
      const res = await fetch("/api/my-applications", { cache: "no-store" });
      const data = (await res.json().catch(() => null)) as {
        applications?: ApiApplicationRow[];
        error?: string;
      } | null;

      if (!res.ok) {
        throw new Error(data?.error || "Gagal memuat daftar lamaran Anda.");
      }

      const mapped = (data?.applications ?? []).map((row, idx) =>
        toApplicationItem(row, idx)
      );
      setApplications(mapped);
      setSelectedId((prev) =>
        mapped.some((m) => m.id === prev) ? prev : (mapped[0]?.id ?? "")
      );

      const now = new Date();
      setLastSyncedAt(
        `${String(now.getHours()).padStart(2, "0")}:${String(
          now.getMinutes()
        ).padStart(2, "0")} WIB`
      );
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Gagal memuat daftar lamaran Anda."
      );
    } finally {
      setLoading(false);
      setIsSyncing(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    fetch("/api/my-applications", { cache: "no-store" })
      .then(async (res) => {
        const data = (await res.json().catch(() => null)) as {
          applications?: ApiApplicationRow[];
          error?: string;
        } | null;
        if (!res.ok) {
          throw new Error(data?.error || "Gagal memuat daftar lamaran Anda.");
        }
        return data?.applications ?? [];
      })
      .then((rows) => {
        if (!active) return;
        const mapped = rows.map((row, idx) => toApplicationItem(row, idx));
        setApplications(mapped);
        setSelectedId((prev) =>
          mapped.some((m) => m.id === prev) ? prev : (mapped[0]?.id ?? "")
        );
        const now = new Date();
        setLastSyncedAt(
          `${String(now.getHours()).padStart(2, "0")}:${String(
            now.getMinutes()
          ).padStart(2, "0")} WIB`
        );
      })
      .catch((err) => {
        if (!active) return;
        setError(
          err instanceof Error
            ? err.message
            : "Gagal memuat daftar lamaran Anda."
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    const timer = setInterval(() => {
      fetchApplications(true);
    }, 15000);
    return () => {
      active = false;
      clearInterval(timer);
    };
  }, [fetchApplications]);

  const handleRespondInvitation = async (
    applicationId: string,
    decision: "Diterima" | "Ditolak"
  ) => {
    try {
      setResponding(decision);
      const res = await fetch(`/api/my-applications/${applicationId}/respond`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ decision }),
      });
      if (!res.ok) {
        const data = (await res.json().catch(() => null)) as {
          error?: string;
        } | null;
        throw new Error(data?.error || "Gagal mengirim konfirmasi.");
      }
      await fetchApplications(true);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Gagal mengirim konfirmasi."
      );
    } finally {
      setResponding(null);
    }
  };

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
      filtered.find((item) => item.id === selectedId) ??
      filtered[0] ??
      applications[0] ??
      null,
    [filtered, selectedId, applications]
  );

  const inProgressCount =
    counts.submitted + counts.reviewed + counts.shortlisted;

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
            Pantau seluruh lamaran yang telah Anda kirim beserta undangan
            wawancara AI secara langsung.
          </p>
        </div>

        <div className="flex shrink-0 flex-col items-start gap-2 sm:items-end">
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => fetchApplications(true)}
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
            sub: "Masuk, Shortlist & Siap Diundang",
            accent: "text-blue-600",
          },
          {
            label: "Undangan Wawancara",
            value: counts.interview,
            sub: "Undangan aktif dari HR",
            accent: "text-amber-600",
          },
          {
            label: "Diterima / Offer",
            value: counts.offer,
            sub: "Lolos seleksi akhir",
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

      {error && (
        <div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-semibold text-red-700">
          {error}
        </div>
      )}

      {/* Filter & Pencarian */}
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div className="flex items-center gap-2 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {(
            [
              { key: "all", label: "Semua" },
              { key: "submitted", label: "Baru Masuk" },
              { key: "shortlisted", label: "Shortlisted" },
              { key: "reviewed", label: "Siap Diundang" },
              { key: "interview", label: "Diundang" },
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

      {/* Konten Utama */}
      {loading ? (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-7">
            {[1, 2].map((i) => (
              <div
                key={i}
                className="h-44 animate-pulse rounded-2xl border border-slate-200/80 bg-white p-5"
              />
            ))}
          </div>
          <div className="h-96 animate-pulse rounded-2xl border border-slate-200/80 bg-white p-6 lg:col-span-5" />
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-200 bg-white p-10 text-center">
          <p className="font-display text-base font-bold text-slate-900">
            {applications.length === 0
              ? "Belum ada lamaran yang dikirim"
              : "Tidak ada lamaran yang cocok"}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            {applications.length === 0
              ? "Mulai lamar pekerjaan impian Anda untuk memantau proses seleksinya di sini."
              : "Coba ubah filter status atau kata kunci pencarian Anda."}
          </p>
          {applications.length === 0 && (
            <Link
              href="/cari-lowongan"
              className="mt-4 inline-flex items-center rounded-full bg-blue-600 px-5 py-2 text-xs font-semibold text-white hover:bg-blue-700"
            >
              Cari Lowongan Sekarang →
            </Link>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Kolom Kiri: Daftar Kartu Lamaran */}
          <div className="space-y-4 lg:col-span-7">
            {filtered.map((app) => {
              const meta = STAGE_META[app.stage];
              const isSelected = selectedApp?.id === app.id;
              const isRejected = app.stage === "rejected";

              const stepIndex =
                app.rawStatus === "Baru Masuk"
                  ? 0
                  : app.rawStatus === "Shortlisted"
                    ? 1
                    : app.rawStatus === "Siap Diundang"
                      ? 2
                      : app.rawStatus === "Diundang"
                        ? 3
                        : 4;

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
                        className={`flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-xl text-xs font-bold text-white ${
                          app.companyLogoUrl
                            ? "border border-slate-200/80 bg-white"
                            : app.companyColor
                        }`}
                      >
                        {app.companyLogoUrl ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={app.companyLogoUrl}
                            alt={`Logo ${app.company}`}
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
                        {app.rawStatus}
                      </span>
                      <span className="text-[11px] text-slate-400">
                        Update {app.lastUpdated}
                      </span>
                    </div>
                  </div>

                  {/* Mini Progress Stepper */}
                  <div className="mt-4 border-t border-slate-100 pt-3">
                    <div className="grid grid-cols-5 gap-1.5">
                      {PIPELINE_STEPS.map((stepLabel, idx) => {
                        const reached = idx <= stepIndex;
                        const isCurrent = idx === stepIndex;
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
                                    ? "font-semibold text-rose-600"
                                    : "font-semibold text-slate-900"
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
                    {selectedApp.rawStatus}
                  </span>
                </div>

                {/* Kartu Jadwal Wawancara jika sudah dikirim HR */}
                {selectedApp.invitation &&
                  selectedApp.invitation.status !== "Perlu Persetujuan" && (
                    <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-4">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-amber-900">
                          Jadwal Wawancara Aktif
                        </span>
                        <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-semibold text-amber-800">
                          {selectedApp.invitation.status}
                        </span>
                      </div>
                      <div className="mt-2.5 space-y-1 text-xs text-amber-900/90">
                        <p>
                          <strong>Tanggal:</strong>{" "}
                          {selectedApp.invitation.scheduleDate || "-"}
                        </p>
                        <p>
                          <strong>Waktu:</strong>{" "}
                          {selectedApp.invitation.scheduleTime || "-"}
                        </p>
                        <p>
                          <strong>Format:</strong>{" "}
                          {selectedApp.invitation.interviewMode}
                        </p>
                        {selectedApp.invitation.interviewerName && (
                          <p>
                            <strong>Pewawancara:</strong>{" "}
                            {selectedApp.invitation.interviewerName}
                          </p>
                        )}
                        {selectedApp.invitation.meetingLink && (
                          <p className="break-all">
                            <strong>
                              {selectedApp.invitation.interviewMode === "Offline"
                                ? "Lokasi:"
                                : "Link Meeting:"}
                            </strong>{" "}
                            {selectedApp.invitation.meetingLink.startsWith(
                              "http"
                            ) ? (
                              <a
                                href={selectedApp.invitation.meetingLink}
                                target="_blank"
                                rel="noreferrer"
                                className="font-semibold text-blue-700 underline"
                              >
                                {selectedApp.invitation.meetingLink}
                              </a>
                            ) : (
                              selectedApp.invitation.meetingLink
                            )}
                          </p>
                        )}
                      </div>

                      {selectedApp.invitation.status === "Terkirim" && (
                        <div className="mt-3.5 flex items-center gap-2 border-t border-amber-200/70 pt-3">
                          <button
                            type="button"
                            disabled={responding !== null}
                            onClick={() =>
                              handleRespondInvitation(
                                selectedApp.id,
                                "Diterima"
                              )
                            }
                            className="flex-1 cursor-pointer rounded-xl bg-emerald-600 px-3 py-2 text-xs font-semibold text-white transition-colors hover:bg-emerald-700 disabled:opacity-60"
                          >
                            {responding === "Diterima"
                              ? "Menyimpan..."
                              : "Terima Undangan"}
                          </button>
                          <button
                            type="button"
                            disabled={responding !== null}
                            onClick={() =>
                              handleRespondInvitation(selectedApp.id, "Ditolak")
                            }
                            className="cursor-pointer rounded-xl border border-rose-200 bg-white px-3 py-2 text-xs font-semibold text-rose-600 transition-colors hover:bg-rose-50 disabled:opacity-60"
                          >
                            {responding === "Ditolak"
                              ? "Menyimpan..."
                              : "Tolak"}
                          </button>
                        </div>
                      )}
                    </div>
                  )}

                {/* Info Dokumen & Kompensasi */}
                <div className="grid grid-cols-2 gap-3 rounded-xl border border-slate-100 bg-slate-50/70 p-3.5 text-xs">
                  <div>
                    <p className="text-[11px] text-slate-400">CV Digunakan</p>
                    <p className="mt-0.5 truncate font-semibold text-slate-800">
                      {selectedApp.cvUsed}
                    </p>
                  </div>
                  <div>
                    <p className="text-[11px] text-slate-400">Estimasi Gaji</p>
                    <p className="mt-0.5 truncate font-semibold text-slate-800">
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
