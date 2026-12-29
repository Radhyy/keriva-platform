"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";
import { CompanySidebar } from "@/components/CompanySidebar";
import { INITIAL_COMPANY_CANDIDATES } from "@/data/companyCandidates";

function CandidateAvatar({
  name,
  avatarUrl,
}: {
  name: string;
  avatarUrl: string | null;
}) {
  const [imgFailed, setImgFailed] = useState(false);

  if (!avatarUrl || imgFailed) {
    return (
      <div className="flex h-full w-full items-center justify-center bg-blue-50 text-blue-600">
        <svg
          viewBox="0 0 24 24"
          fill="none"
          className="h-7 w-7"
          stroke="currentColor"
          strokeWidth="1.9"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
          <circle cx="12" cy="7" r="4" />
        </svg>
      </div>
    );
  }

  return (
    <Image
      src={avatarUrl}
      alt={name}
      width={64}
      height={64}
      unoptimized
      onError={() => setImgFailed(true)}
      className="h-full w-full object-cover"
    />
  );
}

const ROLE_FILTERS = [
  "Semua Lowongan",
  "Frontend Developer",
  "Backend Developer",
  "DevOps Engineer",
  "Database Engineer",
];

export default function AiTalentMatchingPage() {
  const [selectedRole, setSelectedRole] = useState("Semua Lowongan");
  const [search, setSearch] = useState("");
  const [savedIds, setSavedIds] = useState<string[]>(["cand-1"]);

  const rankedCandidates = useMemo(() => {
    const q = search.trim().toLowerCase();
    return [...INITIAL_COMPANY_CANDIDATES]
      .sort((a, b) => b.matchScore - a.matchScore)
      .filter((cand) => {
        const matchRole =
          selectedRole === "Semua Lowongan" || cand.role === selectedRole;
        const matchQuery =
          !q ||
          cand.name.toLowerCase().includes(q) ||
          cand.role.toLowerCase().includes(q) ||
          cand.skills.some((s) => s.toLowerCase().includes(q));
        return matchRole && matchQuery;
      });
  }, [selectedRole, search]);

  const toggleSave = (id: string) => {
    setSavedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const highMatchCount = INITIAL_COMPANY_CANDIDATES.filter(
    (c) => c.matchScore >= 90
  ).length;
  const avgScore = Math.round(
    INITIAL_COMPANY_CANDIDATES.reduce((sum, c) => sum + c.matchScore, 0) /
      INITIAL_COMPANY_CANDIDATES.length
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
                AI Talent Matching
              </h1>
              <p className="mt-0.5 text-xs text-slate-500 sm:text-sm">
                Peringkat kandidat otomatis berdasarkan kecocokan profil,
                keterampilan, pengalaman, dan minat dengan lowongan Anda.
              </p>
            </div>
          </div>
        </header>

        {/* Summary Strip (1 Baris 4 Kartu) */}
        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {[
            {
              title: "Kandidat Terindeks",
              value: `${INITIAL_COMPANY_CANDIDATES.length}`,
              sub: "Diurutkan oleh AI",
              dotColor: "bg-indigo-400",
              heights: [3, 2, 4, 2, 3, 2, 3, 5, 3],
            },
            {
              title: "Sangat Cocok (≥90%)",
              value: `${highMatchCount}`,
              sub: "Prioritas wawancara",
              dotColor: "bg-sky-400",
              heights: [2, 4, 2, 3, 1, 2, 3, 4, 5],
            },
            {
              title: "Rata-rata Match AI",
              value: `${avgScore}%`,
              sub: "+4% vs minggu lalu",
              dotColor: "bg-emerald-400",
              heights: [2, 3, 5, 4, 2, 3, 4, 3, 5],
            },
            {
              title: "Siap Diundang",
              value: `${INITIAL_COMPANY_CANDIDATES.filter((c) => c.status === "Siap Diundang").length}`,
              sub: "Masuk Undangan AI",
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

        {/* Filter Lowongan & Search */}
        <div className="mt-6 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div className="flex flex-wrap items-center gap-2">
            {ROLE_FILTERS.map((role) => {
              const active = selectedRole === role;
              return (
                <button
                  key={role}
                  type="button"
                  onClick={() => setSelectedRole(role)}
                  className={`cursor-pointer rounded-full border px-4 py-1.5 text-xs font-semibold transition-all ${
                    active
                      ? "border-slate-900 bg-slate-900 text-white"
                      : "border-slate-200 bg-white text-slate-600 hover:border-blue-300 hover:text-blue-600"
                  }`}
                >
                  {role}
                </button>
              );
            })}
          </div>

          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari skill atau nama kandidat..."
            className="w-full rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none sm:w-64"
          />
        </div>

        {/* Grid Card Kandidat Ter-ranking (Bentuk Card Sama) */}
        <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
          {rankedCandidates.map((cand, index) => {
            const isSaved = savedIds.includes(cand.id);
            return (
              <article
                key={cand.id}
                className="flex flex-col justify-between rounded-[1.75rem] border border-slate-200/80 bg-white p-3.5 shadow-[0_8px_28px_rgba(15,23,42,0.04)] transition-all hover:-translate-y-0.5 hover:border-blue-200"
              >
                <div>
                  {/* Cover Border pakai border2.jpg + Rank Pill */}
                  <div className="relative h-24 w-full overflow-hidden rounded-2xl bg-blue-600">
                    <Image
                      src="/border2.jpg"
                      alt="Banner kandidat"
                      fill
                      className="object-cover"
                    />
                    <span className="absolute top-2.5 right-2.5 rounded-full bg-white/90 px-2.5 py-0.5 text-[11px] font-bold text-slate-900 backdrop-blur-sm">
                      Rank #{index + 1}
                    </span>
                  </div>

                  {/* Overlapping Avatar */}
                  <div className="relative -mt-9 ml-3 h-16 w-16 overflow-hidden rounded-full border-4 border-white bg-white shadow-sm">
                    <CandidateAvatar
                      name={cand.name}
                      avatarUrl={cand.avatarUrl}
                    />
                  </div>

                  {/* Nama + Role + Match Pill + Bookmark */}
                  <div className="mt-3 flex items-start justify-between gap-2 px-1.5">
                    <div>
                      <h2 className="font-display text-base font-bold text-slate-900">
                        {cand.name}
                      </h2>
                      <p className="mt-0.5 text-xs text-slate-500">
                        {cand.role}
                      </p>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <span
                        className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-[11px] font-semibold whitespace-nowrap ${
                          cand.matchScore >= 90
                            ? "border-blue-200 bg-blue-50/80 text-blue-700"
                            : "border-slate-200 bg-slate-50 text-slate-600"
                        }`}
                      >
                        <svg
                          viewBox="0 0 24 24"
                          fill="currentColor"
                          className="h-3 w-3 shrink-0"
                          aria-hidden="true"
                        >
                          <path d="M12 2L14.2 9.8L22 12L14.2 14.2L12 22L9.8 14.2L2 12L9.8 9.8L12 2Z" />
                        </svg>
                        <span>
                          {cand.matchScore >= 90 ? "Sangat Cocok" : "Cocok"}
                        </span>
                      </span>

                      <button
                        type="button"
                        onClick={() => toggleSave(cand.id)}
                        aria-label={`Simpan ${cand.name}`}
                        className={`flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border transition-colors ${
                          isSaved
                            ? "border-blue-200 bg-blue-50 text-blue-600"
                            : "border-slate-200 text-slate-400 hover:border-blue-200 hover:text-blue-600"
                        }`}
                      >
                        <svg
                          viewBox="0 0 24 24"
                          fill={isSaved ? "currentColor" : "none"}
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
                  </div>

                  {/* 3 Kolom Statistik Match */}
                  <div className="mt-4 grid grid-cols-3 gap-2 border-t border-slate-100 px-1.5 pt-4 text-center">
                    <div>
                      <p className="font-display text-sm font-bold text-slate-900">
                        <span className="mr-1 text-blue-600">★</span>
                        {cand.matchScore}%
                      </p>
                      <p className="mt-0.5 text-[11px] text-slate-400">
                        Kecocokan
                      </p>
                    </div>

                    <div>
                      <p className="font-display text-sm font-bold text-slate-900">
                        {cand.skills.length}
                      </p>
                      <p className="mt-0.5 text-[11px] text-slate-400">
                        Skill Cocok
                      </p>
                    </div>

                    <div>
                      <p className="font-display text-sm font-bold text-slate-900">
                        {cand.experience}
                      </p>
                      <p className="mt-0.5 text-[11px] text-slate-400">
                        Pengalaman
                      </p>
                    </div>
                  </div>
                </div>

                {/* Tombol Detail */}
                <Link
                  href={`/perusahaan/kandidat/${cand.id}`}
                  className="mt-5 flex w-full items-center justify-between rounded-full bg-slate-900 p-1.5 pr-5 text-xs font-semibold text-white transition-colors hover:bg-blue-600"
                >
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-white text-slate-900">
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      className="h-4 w-4"
                      stroke="currentColor"
                      strokeWidth="2.2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                    >
                      <path d="M5 12h14" />
                      <path d="M13 6l6 6-6 6" />
                    </svg>
                  </span>
                  <span className="flex-1 text-center">Detail</span>
                </Link>
              </article>
            );
          })}
        </div>
      </div>
    </div>
  );
}
