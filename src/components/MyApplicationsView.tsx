"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";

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
  interviewSchedule?: {
    date: string;
    time: string;
    mode: string;
    interviewer: string;
  };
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

const INITIAL_APPLICATIONS: ApplicationItem[] = [
  {
    id: "app-101",
    jobId: "1",
    jobTitle: "Frontend Developer (Next.js & TypeScript)",
    company: "PT Wowrack Indonesia",
    companyInitials: "WI",
    companyColor: "bg-blue-600",
    location: "Jakarta Selatan",
    workMode: "Hybrid",
    jobType: "Full-time",
    salaryRange: "Rp 8.000.000 – Rp 12.000.000",
    appliedAt: "26 Des 2026",
    lastUpdated: "12 menit yang lalu",
    stage: "interview",
    matchScore: 94,
    cvUsed: "CV Profil Keriva (ATS)",
    liveNote:
      "Tim HR mengirim undangan wawancara teknis bersama Engineering Lead.",
    interviewSchedule: {
      date: "Kamis, 2 Jan 2027",
      time: "10:00 – 10:45 WIB",
      mode: "Google Meet (Online)",
      interviewer: "Bima Pratama • Engineering Manager",
    },
    timeline: [
      {
        stage: "Lamaran Terkirim",
        description: "Dokumen CV ATS & jawaban pertanyaan berhasil diterima.",
        timestamp: "26 Des 2026, 09:14 WIB",
        done: true,
      },
      {
        stage: "Ditinjau HR",
        description: "Rekruter membuka profil dan portofolio proyek Anda.",
        timestamp: "27 Des 2026, 13:40 WIB",
        done: true,
      },
      {
        stage: "Shortlisted",
        description: "Skor AI Talent Match 94% — masuk daftar kandidat prioritas.",
        timestamp: "28 Des 2026, 16:05 WIB",
        done: true,
      },
      {
        stage: "Undangan Wawancara",
        description: "Jadwal wawancara teknis telah dikirim ke notifikasi Anda.",
        timestamp: "29 Des 2026, 22:43 WIB",
        done: true,
        current: true,
      },
      {
        stage: "Keputusan Akhir",
        description: "Menunggu hasil evaluasi sesi wawancara.",
        timestamp: "Estimasi 3-5 hari kerja",
        done: false,
      },
    ],
  },
  {
    id: "app-102",
    jobId: "2",
    jobTitle: "Fullstack Web Engineer",
    company: "Nusantara Tech Solutions",
    companyInitials: "NT",
    companyColor: "bg-slate-900",
    location: "Surabaya",
    workMode: "Remote",
    jobType: "Full-time",
    salaryRange: "Rp 9.000.000 – Rp 14.000.000",
    appliedAt: "24 Des 2026",
    lastUpdated: "1 jam yang lalu",
    stage: "shortlisted",
    matchScore: 91,
    cvUsed: "CV_Radhiyya_Fullstack.pdf",
    liveNote:
      "Lolos screening awal HR dan sedang dijadwalkan untuk sesi interview.",
    timeline: [
      {
        stage: "Lamaran Terkirim",
        description: "Lamaran & CV PDF terunggah sempurna.",
        timestamp: "24 Des 2026, 19:22 WIB",
        done: true,
      },
      {
        stage: "Ditinjau HR",
        description: "HR telah meninjau pengalaman Next.js dan PostgreSQL Anda.",
        timestamp: "26 Des 2026, 10:15 WIB",
        done: true,
      },
      {
        stage: "Shortlisted",
        description: "Profil Anda diteruskan ke Hiring Manager.",
        timestamp: "29 Des 2026, 21:50 WIB",
        done: true,
        current: true,
      },
      {
        stage: "Undangan Wawancara",
        description: "Menunggu slot jadwal dari tim engineering.",
        timestamp: "Menunggu",
        done: false,
      },
      {
        stage: "Keputusan Akhir",
        description: "Tahap penawaran kerja atau keputusan final.",
        timestamp: "Menunggu",
        done: false,
      },
    ],
  },
  {
    id: "app-103",
    jobId: "3",
    jobTitle: "UI/UX & Frontend Specialist",
    company: "Kreasi Digital Studio",
    companyInitials: "KD",
    companyColor: "bg-indigo-600",
    location: "Yogyakarta",
    workMode: "Remote",
    jobType: "Kontrak",
    salaryRange: "Rp 6.500.000 – Rp 9.500.000",
    appliedAt: "21 Des 2026",
    lastUpdated: "3 jam yang lalu",
    stage: "offer",
    matchScore: 96,
    cvUsed: "CV Profil Keriva (ATS)",
    liveNote:
      "Selamat! Perusahaan mengirimkan surat penawaran kerja (Offering Letter).",
    timeline: [
      {
        stage: "Lamaran Terkirim",
        description: "Lamaran masuk ke pipeline Kreasi Digital Studio.",
        timestamp: "21 Des 2026, 08:40 WIB",
        done: true,
      },
      {
        stage: "Ditinjau HR",
        description: "Portofolio UI & case study ditinjau tim desain.",
        timestamp: "22 Des 2026, 11:00 WIB",
        done: true,
      },
      {
        stage: "Shortlisted",
        description: "Masuk 3 kandidat terbaik untuk posisi ini.",
        timestamp: "23 Des 2026, 15:20 WIB",
        done: true,
      },
      {
        stage: "Undangan Wawancara",
        description: "Wawancara selesai dilaksanakan dengan sangat baik.",
        timestamp: "26 Des 2026, 14:00 WIB",
        done: true,
      },
      {
        stage: "Diterima (Offer)",
        description: "Offering letter telah dikirim ke email terdaftar Anda.",
        timestamp: "29 Des 2026, 19:30 WIB",
        done: true,
        current: true,
      },
    ],
  },
  {
    id: "app-104",
    jobId: "4",
    jobTitle: "Backend Node.js Developer",
    company: "PT Bukit Inti Makmur Abadi",
    companyInitials: "BI",
    companyColor: "bg-sky-600",
    location: "Sidoarjo",
    workMode: "On-site",
    jobType: "Full-time",
    salaryRange: "Rp 6.000.000 – Rp 8.500.000",
    appliedAt: "28 Des 2026",
    lastUpdated: "45 menit yang lalu",
    stage: "reviewed",
    matchScore: 86,
    cvUsed: "CV Profil Keriva (ATS)",
    liveNote: "Rekruter sedang memeriksa kecocokan skill & pengalaman kerja.",
    timeline: [
      {
        stage: "Lamaran Terkirim",
        description: "Lamaran diterima oleh sistem rekrutmen perusahaan.",
        timestamp: "28 Des 2026, 17:05 WIB",
        done: true,
      },
      {
        stage: "Ditinjau HR",
        description: "HR sedang meninjau CV dan sertifikasi Anda.",
        timestamp: "29 Des 2026, 22:10 WIB",
        done: true,
        current: true,
      },
      {
        stage: "Shortlisted",
        description: "Menunggu hasil review rekruter.",
        timestamp: "Menunggu",
        done: false,
      },
      {
        stage: "Undangan Wawancara",
        description: "Belum dimulai.",
        timestamp: "Menunggu",
        done: false,
      },
      {
        stage: "Keputusan Akhir",
        description: "Belum dimulai.",
        timestamp: "Menunggu",
        done: false,
      },
    ],
  },
  {
    id: "app-105",
    jobId: "5",
    jobTitle: "Software Engineer Intern",
    company: "PT Tirtakencana Tatawarna",
    companyInitials: "TT",
    companyColor: "bg-teal-600",
    location: "Surabaya",
    workMode: "On-site",
    jobType: "Magang",
    salaryRange: "Rp 3.500.000 – Rp 4.500.000",
    appliedAt: "29 Des 2026",
    lastUpdated: "Baru saja",
    stage: "submitted",
    matchScore: 89,
    cvUsed: "CV Profil Keriva (ATS)",
    liveNote: "Lamaran berhasil masuk antrean review tim HR perusahaan.",
    timeline: [
      {
        stage: "Lamaran Terkirim",
        description: "Lamaran terkirim dan terindeks oleh AI Matching.",
        timestamp: "29 Des 2026, 22:50 WIB",
        done: true,
        current: true,
      },
      {
        stage: "Ditinjau HR",
        description: "Menunggu HR membuka berkas lamaran.",
        timestamp: "Menunggu",
        done: false,
      },
      {
        stage: "Shortlisted",
        description: "Belum dimulai.",
        timestamp: "Menunggu",
        done: false,
      },
      {
        stage: "Undangan Wawancara",
        description: "Belum dimulai.",
        timestamp: "Menunggu",
        done: false,
      },
      {
        stage: "Keputusan Akhir",
        description: "Belum dimulai.",
        timestamp: "Menunggu",
        done: false,
      },
    ],
  },
  {
    id: "app-106",
    jobId: "6",
    jobTitle: "Mobile React Native Developer",
    company: "PT Karya Anugerah Jaya",
    companyInitials: "KA",
    companyColor: "bg-rose-600",
    location: "Malang",
    workMode: "Hybrid",
    jobType: "Full-time",
    salaryRange: "Rp 7.000.000 – Rp 10.000.000",
    appliedAt: "15 Des 2026",
    lastUpdated: "2 hari yang lalu",
    stage: "rejected",
    matchScore: 72,
    cvUsed: "CV_Radhiyya_Fullstack.pdf",
    liveNote:
      "Posisi ini telah diisi kandidat lain. Tetap pantau lowongan serupa lainnya.",
    timeline: [
      {
        stage: "Lamaran Terkirim",
        description: "Lamaran berhasil dikirim.",
        timestamp: "15 Des 2026, 10:12 WIB",
        done: true,
      },
      {
        stage: "Ditinjau HR",
        description: "Berkas ditinjau oleh rekruter.",
        timestamp: "17 Des 2026, 09:30 WIB",
        done: true,
      },
      {
        stage: "Keputusan Akhir",
        description: "Perusahaan memilih kandidat dengan pengalaman iOS native lebih lanjut.",
        timestamp: "27 Des 2026, 16:00 WIB",
        done: true,
        current: true,
      },
    ],
  },
];

type FilterKey = "all" | ApplicationStageKey;

export function MyApplicationsView({
  compact = false,
}: {
  compact?: boolean;
}) {
  const [filter, setFilter] = useState<FilterKey>("all");
  const [search, setSearch] = useState("");
  const [selectedId, setSelectedId] = useState<string>(INITIAL_APPLICATIONS[0].id);
  const [isSyncing, setIsSyncing] = useState(false);
  const [lastSyncedAt, setLastSyncedAt] = useState("22:55 WIB");

  // Simulasi indikator waktu sinkronisasi real-time di UI
  useEffect(() => {
    const timer = setInterval(() => {
      const now = new Date();
      const hh = String(now.getHours()).padStart(2, "0");
      const mm = String(now.getMinutes()).padStart(2, "0");
      setLastSyncedAt(`${hh}:${mm} WIB`);
    }, 60000);
    return () => clearInterval(timer);
  }, []);

  const handleManualSync = () => {
    setIsSyncing(true);
    setTimeout(() => {
      const now = new Date();
      const hh = String(now.getHours()).padStart(2, "0");
      const mm = String(now.getMinutes()).padStart(2, "0");
      setLastSyncedAt(`${hh}:${mm} WIB`);
      setIsSyncing(false);
    }, 600);
  };

  const counts = useMemo(() => {
    const map: Record<FilterKey, number> = {
      all: INITIAL_APPLICATIONS.length,
      submitted: 0,
      reviewed: 0,
      shortlisted: 0,
      interview: 0,
      offer: 0,
      rejected: 0,
    };
    for (const item of INITIAL_APPLICATIONS) {
      map[item.stage] += 1;
    }
    return map;
  }, []);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return INITIAL_APPLICATIONS.filter((item) => {
      if (filter !== "all" && item.stage !== filter) return false;
      if (!q) return true;
      return (
        item.jobTitle.toLowerCase().includes(q) ||
        item.company.toLowerCase().includes(q) ||
        item.location.toLowerCase().includes(q)
      );
    });
  }, [filter, search]);

  const selectedApp = useMemo(
    () =>
      filtered.find((item) => item.id === selectedId) ??
      filtered[0] ??
      INITIAL_APPLICATIONS[0],
    [filtered, selectedId]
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
            Pantau seluruh lamaran yang telah Anda kirim beserta perubahan tahap
            seleksi secara langsung.
          </p>
        </div>

        <div className="flex shrink-0 flex-col items-start gap-2 sm:items-end">
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={handleManualSync}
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
      {filtered.length === 0 ? (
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
                        className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-xs font-bold text-white ${app.companyColor}`}
                      >
                        {app.companyInitials}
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

                {/* Kartu Jadwal Wawancara jika tahap interview */}
                {selectedApp.interviewSchedule && (
                  <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-4">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-amber-900">
                        Jadwal Wawancara Aktif
                      </span>
                      <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-semibold text-amber-800">
                        Undangan AI
                      </span>
                    </div>
                    <div className="mt-2.5 space-y-1 text-xs text-amber-900/90">
                      <p>
                        <strong>Tanggal:</strong>{" "}
                        {selectedApp.interviewSchedule.date}
                      </p>
                      <p>
                        <strong>Waktu:</strong>{" "}
                        {selectedApp.interviewSchedule.time}
                      </p>
                      <p>
                        <strong>Media:</strong>{" "}
                        {selectedApp.interviewSchedule.mode}
                      </p>
                      <p>
                        <strong>Pewawancara:</strong>{" "}
                        {selectedApp.interviewSchedule.interviewer}
                      </p>
                    </div>
                  </div>
                )}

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
