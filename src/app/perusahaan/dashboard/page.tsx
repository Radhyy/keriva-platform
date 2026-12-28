"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { CompanySidebar } from "@/components/CompanySidebar";

const WEEKLY_APPLICANTS = [
  { label: "Jul 6", value: 62 },
  { label: "", value: 78 },
  { label: "", value: 71 },
  { label: "", value: 84 },
  { label: "", value: 69 },
  { label: "", value: 92 },
  { label: "", value: 88 },
  { label: "", value: 105 },
  { label: "", value: 98 },
  { label: "", value: 118 },
  { label: "", value: 126 },
  { label: "Des 28", value: 148, active: true },
];

const PIPELINE_STAGES = [
  {
    label: "Pelamar Masuk",
    count: "148",
    note: "100%",
    leftPct: 0,
    widthPct: 100,
    tone: "bg-slate-200",
  },
  {
    label: "AI Screening",
    count: "96",
    note: "64.8%",
    leftPct: 12,
    widthPct: 68,
    tone: "bg-blue-200",
  },
  {
    label: "Shortlisted",
    count: "42",
    note: "28.3%",
    leftPct: 30,
    widthPct: 45,
    tone: "bg-blue-300",
  },
  {
    label: "Undangan AI",
    count: "24",
    note: "16.2%",
    leftPct: 46,
    widthPct: 30,
    tone: "bg-blue-400",
  },
  {
    label: "Wawancara",
    count: "14",
    note: "9.4%",
    leftPct: 60,
    widthPct: 20,
    tone: "bg-sky-500",
  },
  {
    label: "Diterima",
    count: "5",
    note: "3.4%",
    leftPct: 72,
    widthPct: 12,
    tone: "bg-blue-600",
  },
];

const ACTION_ITEMS = [
  {
    title: "6 draf email undangan AI",
    subtitle: "Menunggu persetujuanmu sebelum dikirim",
    badgeBg: "bg-blue-50 text-blue-600",
  },
  {
    title: "12 pelamar baru masuk",
    subtitle: "Untuk posisi Backend Developer · Sidoarjo",
    badgeBg: "bg-amber-50 text-amber-600",
  },
  {
    title: "3 kandidat menerima undangan",
    subtitle: "Jadwal wawancara dikonfirmasi minggu ini",
    badgeBg: "bg-emerald-50 text-emerald-600",
  },
  {
    title: "1 lowongan perlu review kualifikasi",
    subtitle: "DevOps Engineer · Rata-rata match 76%",
    badgeBg: "bg-sky-50 text-sky-600",
  },
];

export default function PerusahaanDashboardPage() {
  const [dateRange, setDateRange] = useState("7 hari terakhir");
  const [selectedPosition, setSelectedPosition] = useState("Semua Posisi");

  return (
    <div className="flex min-h-screen bg-slate-50/70 text-slate-900">
      <CompanySidebar />

      {/* Main Content Area */}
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
            <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              Overview
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <select
              value={dateRange}
              onChange={(e) => setDateRange(e.target.value)}
              aria-label="Rentang waktu"
              className="rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 focus:border-blue-500 focus:outline-none"
            >
              <option value="7 hari terakhir">7 hari terakhir</option>
              <option value="30 hari terakhir">30 hari terakhir</option>
              <option value="90 hari terakhir">90 hari terakhir</option>
            </select>

            <select
              value={selectedPosition}
              onChange={(e) => setSelectedPosition(e.target.value)}
              aria-label="Filter posisi"
              className="rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 focus:border-blue-500 focus:outline-none"
            >
              <option value="Semua Posisi">Semua Posisi</option>
              <option value="Frontend Developer">Frontend Developer</option>
              <option value="Backend Developer">Backend Developer</option>
              <option value="DevOps Engineer">DevOps Engineer</option>
            </select>

            <Link
              href="/perusahaan/buat-lowongan"
              className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white shadow-sm shadow-blue-600/20 transition-colors hover:bg-blue-700"
            >
              <span>+ Buat Lowongan AI</span>
            </Link>
          </div>
        </header>

        {/* Dashboard Bento Grid (3 Kolom seperti Referensi) */}
        <div className="mt-7 grid grid-cols-1 gap-5 lg:grid-cols-12">
          {/* KOLOM 1 (Kiri): Match Rate + Chart 12 Minggu */}
          <div className="space-y-5 lg:col-span-4">
            {/* Card 1: Rata-rata Match Score */}
            <section className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-[0_6px_24px_rgba(15,23,42,0.03)]">
              <div className="flex items-start justify-between">
                <div>
                  <h2 className="font-display text-sm font-bold text-slate-900">
                    Rata-rata Match Score
                  </h2>
                  <p className="mt-0.5 text-xs text-slate-400">
                    {dateRange} · {selectedPosition}
                  </p>
                </div>
                <span className="flex h-7 w-7 items-center justify-center rounded-full border border-slate-200 text-xs text-slate-400">
                  ⋯
                </span>
              </div>

              <p className="font-display mt-4 text-4xl font-bold tracking-tight text-slate-900">
                84.6%
              </p>

              <div className="mt-2 flex items-center gap-2 text-xs">
                <span className="rounded-md bg-emerald-50 px-2 py-0.5 font-semibold text-emerald-700">
                  ▲ 4.2%
                </span>
                <span className="text-slate-400">vs minggu sebelumnya</span>
              </div>

              <p className="mt-4 text-xs leading-relaxed text-slate-500">
                Melampaui target minimum 80%. AI Talent Matching menemukan{" "}
                <strong className="text-slate-800">24 kandidat</strong> dengan
                kesiapan tinggi minggu ini.
              </p>

              {/* Progress Bar */}
              <div className="mt-4">
                <div className="relative h-3 w-full overflow-hidden rounded-full bg-slate-100">
                  <div className="h-full w-[84.6%] rounded-full bg-gradient-to-r from-blue-600 to-sky-400" />
                </div>
                <div className="mt-1.5 flex justify-between text-[11px] text-slate-400">
                  <span>0%</span>
                  <span className="font-semibold text-slate-700">
                    Target 80%
                  </span>
                </div>
              </div>

              {/* Mini Breakdown Rows */}
              <div className="mt-5 space-y-3 border-t border-slate-100 pt-4 text-xs">
                <div className="flex items-center justify-between">
                  <span className="text-slate-500">Lowongan aktif</span>
                  <span className="font-bold text-slate-900">
                    6{" "}
                    <span className="ml-1 rounded bg-blue-50 px-1.5 py-0.5 text-[10px] text-blue-600">
                      +2 baru
                    </span>
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-500">Total pelamar masuk</span>
                  <span className="font-bold text-slate-900">
                    148{" "}
                    <span className="ml-1 rounded bg-emerald-50 px-1.5 py-0.5 text-[10px] text-emerald-700">
                      ▲ 18%
                    </span>
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-500">Undangan disetujui</span>
                  <span className="font-bold text-slate-900">24</span>
                </div>
              </div>
            </section>

            {/* Card 2: 12 Minggu Terakhir */}
            <section className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-[0_6px_24px_rgba(15,23,42,0.03)]">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-sm font-bold text-slate-900">
                  12 minggu terakhir
                </h2>
                <span className="text-xs text-slate-400">
                  Pelamar per minggu
                </span>
              </div>

              <div className="relative mt-5">
                {/* Target dashed line */}
                <div className="pointer-events-none absolute inset-x-0 top-5 z-10 flex items-center justify-end border-b border-dashed border-slate-300 pb-1 text-[10px] font-medium text-slate-400">
                  Target 120
                </div>

                <div className="flex h-36 items-end justify-between gap-1.5 pt-8">
                  {WEEKLY_APPLICANTS.map((bar, idx) => {
                    const barHeightPx = Math.max(
                      18,
                      Math.round((bar.value / 155) * 108)
                    );
                    return (
                      <div
                        key={idx}
                        title={`Minggu ${idx + 1}: ${bar.value} pelamar`}
                        className="group flex h-full flex-1 flex-col items-center justify-end gap-1"
                      >
                        <span
                          className={`text-[10px] font-bold transition-opacity ${
                            bar.active
                              ? "text-slate-900 opacity-100"
                              : "text-blue-600 opacity-0 group-hover:opacity-100"
                          }`}
                        >
                          {bar.value}
                        </span>
                        <div
                          style={{ height: `${barHeightPx}px` }}
                          className={`w-full rounded-t-md transition-all ${
                            bar.active
                              ? "bg-blue-600 shadow-sm shadow-blue-600/30"
                              : "bg-blue-200/80 group-hover:bg-blue-400"
                          }`}
                        />
                      </div>
                    );
                  })}
                </div>

                <div className="mt-2.5 flex justify-between border-t border-slate-100 pt-2 text-[11px] font-medium text-slate-400">
                  <span>Jul 6</span>
                  <span>Des 28</span>
                </div>
              </div>
            </section>
          </div>

          {/* KOLOM 2 (Tengah): Pipeline Seleksi Rekrutmen */}
          <section className="flex flex-col justify-between rounded-3xl border border-slate-200/80 bg-white p-6 shadow-[0_6px_24px_rgba(15,23,42,0.03)] lg:col-span-4">
            <div>
              <div className="flex items-start justify-between">
                <div>
                  <h2 className="font-display text-sm font-bold text-slate-900">
                    Alur Seleksi Rekrutmen
                  </h2>
                  <p className="mt-0.5 text-xs text-slate-400">
                    Konversi kandidat dari pelamar hingga diterima
                  </p>
                </div>
                <Link
                  href="/perusahaan/lowongan-saya"
                  className="text-xs font-semibold text-blue-600 hover:underline"
                >
                  Detail ›
                </Link>
              </div>

              <div className="mt-7 space-y-5">
                {PIPELINE_STAGES.map((stage) => (
                  <div key={stage.label}>
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-slate-700">
                        {stage.label}
                      </span>
                      <span className="font-bold text-slate-900">
                        {stage.count}{" "}
                        <span className="font-normal text-slate-400">
                          · {stage.note}
                        </span>
                      </span>
                    </div>
                    <div className="relative mt-2 h-3.5 w-full rounded-md bg-slate-50">
                      <div
                        style={{
                          left: `${stage.leftPct}%`,
                          width: `${stage.widthPct}%`,
                        }}
                        className={`absolute top-0 h-full rounded-md ${stage.tone}`}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-8 rounded-2xl border border-slate-100 bg-slate-50/80 p-4">
              <p className="font-display text-xs font-bold text-slate-900">
                AI Talent Matching mempercepat penyaringan hingga 3x.
              </p>
              <p className="mt-1 text-xs leading-relaxed text-slate-500">
                96 dari 148 pelamar otomatis diranking berdasarkan kecocokan
                skill dengan deskripsi pekerjaan.
              </p>
            </div>
          </section>

          {/* KOLOM 3 (Kanan): Kartu Gradien Biru AI Insight + Butuh Tindakan */}
          <div className="space-y-5 lg:col-span-4">
            {/* Blue AI Highlight Card */}
            <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-blue-700 via-blue-600 to-sky-500 p-6 text-white shadow-[0_14px_34px_rgba(37,99,235,0.22)]">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -right-10 -bottom-10 h-44 w-44 rounded-full bg-white/15 blur-xl"
              />

              <div className="relative z-10">
                <div className="flex items-center justify-between text-xs">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 font-semibold backdrop-blur-sm">
                    ✦ Rekomendasi AI
                  </span>
                  <span className="text-blue-100">1 dari 3</span>
                </div>

                <p className="font-display mt-5 text-4xl font-bold tracking-tight">
                  14 kandidat
                </p>
                <p className="font-display mt-1 text-lg font-semibold leading-snug">
                  Sangat cocok siap diundang wawancara
                </p>
                <p className="mt-2.5 text-xs leading-relaxed text-blue-100">
                  AI menemukan 14 kandidat dengan match score ≥ 88% untuk
                  posisi Frontend, Backend, dan DevOps Engineer.
                </p>

                <Link
                  href="/perusahaan/lowongan-saya"
                  className="mt-6 inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-xs font-bold text-slate-900 shadow-sm transition-transform hover:scale-[1.02]"
                >
                  <span>Tinjau 14 kandidat</span>
                  <span>›</span>
                </Link>
              </div>
            </section>

            {/* Butuh Tindakanmu (Needs you) */}
            <section className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-[0_6px_24px_rgba(15,23,42,0.03)]">
              <div className="flex items-start justify-between">
                <div>
                  <h2 className="font-display text-sm font-bold text-slate-900">
                    Butuh tindakanmu
                  </h2>
                  <p className="mt-0.5 text-xs text-slate-400">
                    4 hal minggu ini
                  </p>
                </div>
                <span className="flex h-7 w-7 items-center justify-center rounded-full border border-slate-200 text-xs text-slate-400">
                  ⋯
                </span>
              </div>

              <div className="mt-4 divide-y divide-slate-100">
                {ACTION_ITEMS.map((item) => (
                  <Link
                    key={item.title}
                    href="/perusahaan/lowongan-saya"
                    className="group flex w-full items-center justify-between gap-3 py-3 text-left transition-colors hover:bg-slate-50/70"
                  >
                    <div className="flex items-center gap-3">
                      <span
                        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-bold ${item.badgeBg}`}
                      >
                        •
                      </span>
                      <div>
                        <p className="text-xs font-bold text-slate-900 group-hover:text-blue-600">
                          {item.title}
                        </p>
                        <p className="mt-0.5 text-[11px] text-slate-500">
                          {item.subtitle}
                        </p>
                      </div>
                    </div>
                    <span className="text-sm text-slate-400 group-hover:text-blue-600">
                      ›
                    </span>
                  </Link>
                ))}
              </div>
            </section>
          </div>
        </div>
      </div>
    </div>
  );
}
