"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { CompanySidebar } from "@/components/CompanySidebar";
import {
  CANDIDATE_STATUS_FLOW,
  type CandidateStatus,
} from "@/data/companyCandidates";

type ApplicationCard = {
  id: string;
  jobId: string;
  jobTitle: string;
  jobLocation: string;
  applicantId: string;
  name: string;
  email: string;
  role: string;
  location: string;
  avatarUrl: string | null;
  matchScore: number;
  projectsCount: number;
  experience: string;
  status: CandidateStatus;
  invitationStatus?: string | null;
  invitationSchedule?: string | null;
  isSaved: boolean;
  skills: string[];
};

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

const STATUS_BADGE_STYLE: Record<CandidateStatus, string> = {
  "Baru Masuk": "bg-slate-100 text-slate-700",
  Shortlisted: "bg-blue-50 text-blue-700",
  "Siap Diundang": "bg-amber-50 text-amber-700",
  Diundang: "bg-blue-600 text-white",
  Diterima: "bg-emerald-50 text-emerald-700",
  Ditolak: "bg-red-50 text-red-600",
};

export default function KandidatPelamarPage() {
  const [candidates, setCandidates] = useState<ApplicationCard[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"Semua" | CandidateStatus>(
    "Semua"
  );

  useEffect(() => {
    let active = true;
    async function loadApplications() {
      try {
        setLoading(true);
        setError(null);
        const res = await fetch("/api/applications", { cache: "no-store" });
        const rawText = await res.text();
        let data: { applications?: ApplicationCard[]; error?: string } = {};
        if (rawText) {
          try {
            data = JSON.parse(rawText) as {
              applications?: ApplicationCard[];
              error?: string;
            };
          } catch {
            throw new Error(
              "Respons server tidak valid. Pastikan server dev sudah di-restart setelah update database."
            );
          }
        }
        if (!res.ok) {
          throw new Error(data.error || "Gagal memuat data pelamar.");
        }
        if (active) {
          setCandidates(data.applications ?? []);
        }
      } catch (err) {
        if (active) {
          setError(
            err instanceof Error ? err.message : "Gagal memuat data pelamar."
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    }
    loadApplications();
    return () => {
      active = false;
    };
  }, []);

  const filteredCandidates = useMemo(() => {
    const q = search.trim().toLowerCase();
    return candidates.filter((cand) => {
      const matchStatus =
        statusFilter === "Semua" || cand.status === statusFilter;
      const matchQuery =
        !q ||
        cand.name.toLowerCase().includes(q) ||
        cand.role.toLowerCase().includes(q) ||
        cand.jobTitle.toLowerCase().includes(q) ||
        cand.skills.some((s) => s.toLowerCase().includes(q));
      return matchStatus && matchQuery;
    });
  }, [candidates, search, statusFilter]);

  const toggleSave = async (cand: ApplicationCard) => {
    const nextSaved = !cand.isSaved;
    setCandidates((prev) =>
      prev.map((item) =>
        item.id === cand.id ? { ...item, isSaved: nextSaved } : item
      )
    );
    try {
      const res = await fetch(`/api/applications/${cand.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isSaved: nextSaved }),
      });
      if (!res.ok) {
        throw new Error("Gagal menyimpan status bookmark.");
      }
    } catch {
      setCandidates((prev) =>
        prev.map((item) =>
          item.id === cand.id ? { ...item, isSaved: cand.isSaved } : item
        )
      );
    }
  };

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
                Kandidat &amp; Pelamar
              </h1>
              <p className="mt-0.5 text-xs text-slate-500 sm:text-sm">
                Tinjau profil pelamar, pantau ranking kecocokan AI, dan kelola
                tahap seleksi kandidat.
              </p>
            </div>
          </div>
        </header>

        {/* Summary Strip (1 Baris 4 Kartu ala Lowongan Saya) */}
        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {[
            {
              title: "Total Kandidat",
              value: `${candidates.length}`,
              sub: "Terurut oleh Match AI",
              dotColor: "bg-indigo-400",
              heights: [3, 2, 4, 2, 3, 2, 3, 5, 3],
            },
            {
              title: "Baru Masuk",
              value: `${candidates.filter((c) => c.status === "Baru Masuk").length}`,
              sub: "Perlu ditinjau",
              dotColor: "bg-sky-400",
              heights: [2, 4, 2, 3, 1, 2, 3, 4, 5],
            },
            {
              title: "Shortlisted & Siap",
              value: `${candidates.filter((c) => c.status === "Shortlisted" || c.status === "Siap Diundang").length}`,
              sub: "Siap undangan AI",
              dotColor: "bg-emerald-400",
              heights: [2, 3, 5, 4, 2, 3, 4, 3, 5],
            },
            {
              title: "Sudah Diundang",
              value: `${candidates.filter((c) => c.status === "Diundang").length}`,
              sub: "Menunggu respons",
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

        {/* Filter & Search */}
        <div className="mt-6 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div className="flex flex-wrap items-center gap-2">
            {(["Semua", ...CANDIDATE_STATUS_FLOW] as const).map((status) => {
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
            placeholder="Cari nama, posisi, atau skill..."
            className="w-full rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none sm:w-64"
          />
        </div>

        {/* Loading / Error / Empty / Grid Card Kandidat */}
        {loading ? (
          <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
            {Array.from({ length: 3 }).map((_, idx) => (
              <div
                key={idx}
                className="h-80 animate-pulse rounded-[1.75rem] border border-slate-200/80 bg-white p-4"
              >
                <div className="h-24 w-full rounded-2xl bg-slate-200" />
                <div className="mt-4 h-5 w-40 rounded bg-slate-200" />
                <div className="mt-2 h-3 w-28 rounded bg-slate-100" />
                <div className="mt-8 h-12 w-full rounded-xl bg-slate-100" />
              </div>
            ))}
          </div>
        ) : error ? (
          <div className="mt-6 rounded-3xl border border-red-200 bg-white p-8 text-center">
            <p className="text-sm font-semibold text-red-600">{error}</p>
          </div>
        ) : filteredCandidates.length === 0 ? (
          <div className="mt-6 rounded-3xl border border-slate-200/80 bg-white px-6 py-12 text-center">
            <div className="mx-auto mb-4 flex justify-center">
              <svg
                width="108"
                height="96"
                viewBox="0 0 108 96"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                aria-hidden="true"
              >
                {/* Lingkaran latar lembut */}
                <circle
                  cx="54"
                  cy="52"
                  r="38"
                  fill="#F1F5F9"
                  stroke="#E2E8F0"
                  strokeWidth="1.5"
                />
                {/* Titik dekorasi halus */}
                <circle cx="16" cy="36" r="2.2" fill="#E2E8F0" />
                <circle cx="94" cy="24" r="2.5" fill="#E2E8F0" />
                <circle cx="92" cy="70" r="2" fill="#E2E8F0" />

                {/* 3 Garis kecil di atas dokumen */}
                <line
                  x1="44"
                  y1="10"
                  x2="47"
                  y2="16"
                  stroke="#94A3B8"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                />
                <line
                  x1="54"
                  y1="7"
                  x2="54"
                  y2="15"
                  stroke="#94A3B8"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                />
                <line
                  x1="64"
                  y1="10"
                  x2="61"
                  y2="16"
                  stroke="#94A3B8"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                />

                {/* Kartu dokumen dengan retakan di atas */}
                <path
                  d="M32 21C32 19.3431 33.3431 18 35 18H50L53 26L49 32L54 38L57 29L55 23L58 18H67L76 27V77C76 78.6569 74.6569 80 73 80H35C33.3431 80 32 78.6569 32 77V21Z"
                  fill="#FFFFFF"
                  stroke="#CBD5E1"
                  strokeWidth="1.8"
                  strokeLinejoin="round"
                />
                {/* Lipatan pojok kanan atas */}
                <path
                  d="M67 18V27H76"
                  fill="#E2E8F0"
                  stroke="#CBD5E1"
                  strokeWidth="1.5"
                  strokeLinejoin="round"
                />
                {/* Garis teks kecil di kiri atas */}
                <line
                  x1="37"
                  y1="24"
                  x2="45"
                  y2="24"
                  stroke="#CBD5E1"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                />
                <line
                  x1="37"
                  y1="29"
                  x2="43"
                  y2="29"
                  stroke="#CBD5E1"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                />

                {/* Mata kiri X */}
                <path
                  d="M42 47L47 52M47 47L42 52"
                  stroke="#94A3B8"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                />
                {/* Mata kanan X */}
                <path
                  d="M61 47L66 52M66 47L61 52"
                  stroke="#94A3B8"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                />
                {/* Mulut sedih melengkung */}
                <path
                  d="M43 65C47.5 59.5 60.5 59.5 65 65"
                  stroke="#94A3B8"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                />
              </svg>
            </div>
            <p className="font-display text-base font-bold text-slate-900">
              {candidates.length === 0
                ? "Belum ada pelamar masuk"
                : "Tidak ada pelamar yang cocok dengan filter"}
            </p>
            <p className="mt-1.5 text-xs text-slate-500 sm:text-sm">
              {candidates.length === 0
                ? "Pelamar akan muncul otomatis di sini setelah pencari kerja melamar ke lowongan yang Anda publikasikan."
                : "Coba ubah kata kunci pencarian atau pilih tab status lain."}
            </p>
          </div>
        ) : (
          <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
            {filteredCandidates.map((cand) => (
              <article
                key={cand.id}
                className="flex flex-col justify-between rounded-[1.75rem] border border-slate-200/80 bg-white p-3.5 shadow-[0_8px_28px_rgba(15,23,42,0.04)] transition-all hover:-translate-y-0.5 hover:border-blue-200"
              >
                <div>
                  {/* Cover Border pakai border2.jpg */}
                  <div className="relative h-24 w-full overflow-hidden rounded-2xl bg-blue-600">
                    <Image
                      src="/border2.jpg"
                      alt="Banner kandidat"
                      fill
                      className="object-cover"
                    />
                  </div>

                  {/* Overlapping Avatar */}
                  <div className="relative -mt-9 ml-3 h-16 w-16 overflow-hidden rounded-full border-4 border-white bg-white shadow-sm">
                    <CandidateAvatar
                      name={cand.name}
                      avatarUrl={cand.avatarUrl}
                    />
                  </div>

                  {/* Nama + Role + Status Pill + Bookmark */}
                  <div className="mt-3 flex items-start justify-between gap-2 px-1.5">
                    <div>
                      <h2 className="font-display text-base font-bold text-slate-900">
                        {cand.name}
                      </h2>
                      <p className="mt-0.5 text-xs text-slate-500">
                        {cand.role}
                      </p>
                      <p className="mt-1 inline-block rounded-md bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-600">
                        Melamar: {cand.jobTitle}
                      </p>
                      {cand.invitationStatus &&
                        cand.invitationStatus !== "Perlu Persetujuan" && (
                          <p
                            className={`mt-1 ml-1 inline-block rounded-md px-2 py-0.5 text-[10px] font-semibold ${
                              cand.invitationStatus === "Diterima"
                                ? "bg-emerald-50 text-emerald-700"
                                : cand.invitationStatus === "Ditolak"
                                  ? "bg-rose-50 text-rose-700"
                                  : "bg-amber-50 text-amber-700"
                            }`}
                          >
                            {cand.invitationStatus === "Diterima"
                              ? "Undangan Diterima"
                              : cand.invitationStatus === "Ditolak"
                                ? "Undangan Ditolak"
                                : "Menunggu Konfirmasi"}
                          </p>
                        )}
                    </div>

                    <div className="flex items-center gap-1.5">
                      <span
                        className={`rounded-full px-3 py-1 text-[11px] font-semibold whitespace-nowrap ${
                          STATUS_BADGE_STYLE[cand.status] ??
                          "bg-slate-100 text-slate-700"
                        }`}
                      >
                        {cand.status}
                      </span>

                      <button
                        type="button"
                        onClick={() => toggleSave(cand)}
                        aria-label={`Simpan ${cand.name}`}
                        className={`flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border transition-colors ${
                          cand.isSaved
                            ? "border-blue-200 bg-blue-50 text-blue-600"
                            : "border-slate-200 text-slate-400 hover:border-blue-200 hover:text-blue-600"
                        }`}
                      >
                        <svg
                          viewBox="0 0 24 24"
                          fill={cand.isSaved ? "currentColor" : "none"}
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

                  {/* 3 Kolom Statistik ala Referensi */}
                  <div className="mt-4 grid grid-cols-3 gap-2 border-t border-slate-100 px-1.5 pt-4 text-center">
                    <div>
                      <p className="font-display text-sm font-bold text-slate-900">
                        <span className="mr-1 text-blue-600">★</span>
                        {cand.matchScore}%
                      </p>
                      <p className="mt-0.5 text-[11px] text-slate-400">
                        Match AI
                      </p>
                    </div>

                    <div>
                      <p className="font-display text-sm font-bold text-slate-900">
                        {cand.projectsCount}
                      </p>
                      <p className="mt-0.5 text-[11px] text-slate-400">
                        Proyek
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

                {/* Tombol Detail ke Halaman Profil View Lengkap */}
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
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
