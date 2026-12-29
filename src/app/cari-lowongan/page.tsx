"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";
import { Footer } from "@/components/Footer";
import { Navbar } from "@/components/Navbar";

type RecommendedJob = {
  id: string;
  title: string;
  company: string;
  logo: string;
  workType: string;
  location: string;
  salary?: string;
  postedAt: string;
  isNewForYou?: boolean;
  matchBadge?: "Anda kandidat kuat" | "Kandidat yang sangat kuat";
};

const RECOMMENDED_JOBS: RecommendedJob[] = [
  {
    id: "rec-1",
    title: "Data Analyst Staff Sidoarjo",
    company: "PT. Bukit Inti Makmur Abadi",
    logo: "/logo_industri/bukit-inti.svg",
    workType: "Full time",
    location: "Sidoarjo, Jawa Timur",
    salary: "Rp 5.000.000 – Rp 7.000.000 per bulan",
    postedAt: "16 hari yang lalu",
    isNewForYou: true,
    matchBadge: "Anda kandidat kuat",
  },
  {
    id: "rec-2",
    title: "IT Software",
    company: "PT Karya Anugerah Jaya",
    logo: "/logo_industri/karya-anugerah.svg",
    workType: "Kontrak/Temporer",
    location: "Waru, Jawa Timur",
    salary: "Rp 3.500.000 – Rp 4.000.000 per bulan",
    postedAt: "11 hari yang lalu",
    matchBadge: "Anda kandidat kuat",
  },
  {
    id: "rec-3",
    title: "IT Staff (Web Developer)",
    company: "PT Tirtakencana Tatawarna (Head Office)",
    logo: "/logo_industri/tirtakencana.svg",
    workType: "Full time",
    location: "Surabaya, Jawa Timur",
    salary: "Rp 6.000.000 – Rp 8.500.000 per bulan",
    postedAt: "5 hari yang lalu",
    isNewForYou: true,
    matchBadge: "Kandidat yang sangat kuat",
  },
  {
    id: "rec-4",
    title: "Cloud & DevOps Engineer",
    company: "PT Wowrack Indonesia",
    logo: "/logo_industri/WOWRACK-Logo.jpg",
    workType: "Hybrid",
    location: "Jakarta Selatan, DKI Jakarta",
    salary: "Rp 10.000.000 – Rp 15.000.000 per bulan",
    postedAt: "2 hari yang lalu",
    isNewForYou: true,
    matchBadge: "Kandidat yang sangat kuat",
  },
  {
    id: "rec-5",
    title: "Frontend Developer (Next.js)",
    company: "Nusantara Tech Solutions",
    logo: "/logo_industri/nusantara-tech.svg",
    workType: "Remote",
    location: "Bandung, Jawa Barat",
    salary: "Rp 8.000.000 – Rp 12.000.000 per bulan",
    postedAt: "1 hari yang lalu",
    isNewForYou: true,
    matchBadge: "Anda kandidat kuat",
  },
  {
    id: "rec-6",
    title: "UI/UX Product Designer",
    company: "Kreasi Digital Studio",
    logo: "/logo_industri/kreasi-digital.svg",
    workType: "Full time",
    location: "Yogyakarta, DI Yogyakarta",
    salary: "Rp 6.500.000 – Rp 9.500.000 per bulan",
    postedAt: "3 hari yang lalu",
    matchBadge: "Anda kandidat kuat",
  },
];

const WORK_TYPES = ["Semua", "Full time", "Kontrak/Temporer", "Hybrid", "Remote"];

const POPULAR_SEARCHES = [
  "Frontend",
  "Backend",
  "DevOps",
  "Data Analyst",
  "UI/UX",
];

export default function CariLowonganPage() {
  const [keyword, setKeyword] = useState("");
  const [location, setLocation] = useState("");
  const [selectedWorkType, setSelectedWorkType] = useState("Semua");
  const [onlyStrongMatch, setOnlyStrongMatch] = useState(false);
  const [savedIds, setSavedIds] = useState<string[]>([]);
  const [hiddenIds, setHiddenIds] = useState<string[]>([]);
  const [showWelcomeNotif, setShowWelcomeNotif] = useState(true);

  const visibleJobs = useMemo(() => {
    const q = keyword.trim().toLowerCase();
    const loc = location.trim().toLowerCase();

    return RECOMMENDED_JOBS.filter((job) => {
      if (hiddenIds.includes(job.id)) return false;

      const matchType =
        selectedWorkType === "Semua" || job.workType === selectedWorkType;

      const matchStrong =
        !onlyStrongMatch || job.matchBadge === "Kandidat yang sangat kuat";

      const matchKeyword =
        !q ||
        job.title.toLowerCase().includes(q) ||
        job.company.toLowerCase().includes(q);

      const matchLocation = !loc || job.location.toLowerCase().includes(loc);

      return matchType && matchStrong && matchKeyword && matchLocation;
    });
  }, [keyword, location, selectedWorkType, onlyStrongMatch, hiddenIds]);

  const toggleSave = (id: string) => {
    setSavedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const hideJob = (id: string) => {
    setHiddenIds((prev) => (prev.includes(id) ? prev : [...prev, id]));
  };

  return (
    <div className="min-h-screen bg-white text-slate-900">
      <Navbar />

      <main>
        {/* Banner Pencarian Biru sampai atas (di belakang navbar glass) */}
        <section className="relative overflow-hidden bg-gradient-to-r from-blue-700 via-blue-600 to-sky-500 px-4 pt-32 pb-14 sm:px-6 sm:pt-36 lg:px-10">
          {/* Aset hiasan pojok kanan */}
          <Image
            src="/AsstCariLowonganPage2.png"
            alt=""
            width={280}
            height={210}
            aria-hidden="true"
            className="pointer-events-none absolute top-[58%] right-4 hidden h-auto w-56 -translate-y-1/2 object-contain lg:block xl:right-6 xl:w-[17rem]"
          />

          <div className="relative z-10 mx-auto max-w-5xl text-center">
            <h1 className="font-display text-2xl font-bold tracking-tight text-white sm:text-4xl">
              Cari Loker Terbaru di Seluruh Indonesia
            </h1>
            <p className="mt-2.5 text-sm text-blue-100 sm:text-base">
              Ketik posisi yang kamu incar, pilih kota, lalu temukan kecocokan
              terbaik dengan dukungan AI.
            </p>

            {/* Search Bar Kapsul Putih */}
            <form
              onSubmit={(e) => e.preventDefault()}
              className="mx-auto mt-8 flex max-w-4xl flex-col items-stretch gap-2 rounded-2xl bg-white p-2 shadow-[0_16px_40px_rgba(15,23,42,0.14)] sm:flex-row sm:items-center sm:rounded-full sm:p-2"
            >
              {/* Input Posisi */}
              <div className="flex flex-1 items-center gap-3 px-4 py-2 text-left">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  className="h-5 w-5 shrink-0 text-slate-400"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <circle cx="11" cy="11" r="7" />
                  <path d="M21 21l-4.35-4.35" />
                </svg>
                <div className="w-full">
                  <label
                    htmlFor="search-keyword"
                    className="block text-[11px] font-semibold text-slate-700"
                  >
                    Posisi atau kata kunci
                  </label>
                  <input
                    id="search-keyword"
                    type="text"
                    value={keyword}
                    onChange={(e) => setKeyword(e.target.value)}
                    placeholder="Contoh: Frontend, DevOps, Data Analyst"
                    className="w-full bg-transparent text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none"
                  />
                </div>
              </div>

              <div className="hidden h-9 w-px bg-slate-200 sm:block" />

              {/* Input Lokasi */}
              <div className="flex flex-1 items-center gap-3 border-t border-slate-100 px-4 py-2 text-left sm:border-t-0">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  className="h-5 w-5 shrink-0 text-slate-400"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
                  <circle cx="12" cy="10" r="3" />
                </svg>
                <div className="w-full">
                  <label
                    htmlFor="search-location"
                    className="block text-[11px] font-semibold text-slate-700"
                  >
                    Lokasi
                  </label>
                  <input
                    id="search-location"
                    type="text"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    placeholder="Kota atau provinsi"
                    className="w-full bg-transparent text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none"
                  />
                </div>
              </div>

              {/* Tombol Cari */}
              <button
                type="submit"
                className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl bg-blue-600 px-7 py-3.5 text-sm font-semibold text-white shadow-md shadow-blue-600/25 transition-all hover:bg-blue-700 sm:rounded-full"
              >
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
                  <circle cx="11" cy="11" r="7" />
                  <path d="M21 21l-4.35-4.35" />
                </svg>
                <span>Cari</span>
              </button>
            </form>

            {/* Paling sering dicari */}
            <div className="mt-5 flex flex-wrap items-center justify-center gap-x-4 gap-y-2 text-xs text-blue-100">
              <span>Paling sering dicari:</span>
              {POPULAR_SEARCHES.map((term) => (
                <button
                  key={term}
                  type="button"
                  onClick={() => setKeyword(term)}
                  className="cursor-pointer underline decoration-blue-200/60 underline-offset-4 transition-colors hover:text-white hover:decoration-white"
                >
                  {term}
                </button>
              ))}
            </div>

            {/* Filter Cepat */}
            <div className="mt-6 flex flex-wrap items-center justify-center gap-2">
              {WORK_TYPES.map((type) => {
                const active = selectedWorkType === type;
                return (
                  <button
                    key={type}
                    type="button"
                    onClick={() => setSelectedWorkType(type)}
                    className={`cursor-pointer rounded-full px-3.5 py-1 text-xs font-medium transition-all ${
                      active
                        ? "bg-white text-blue-700 shadow-sm"
                        : "bg-white/15 text-blue-50 hover:bg-white/25"
                    }`}
                  >
                    {type}
                  </button>
                );
              })}

              <button
                type="button"
                onClick={() => setOnlyStrongMatch((prev) => !prev)}
                className={`cursor-pointer rounded-full border px-3.5 py-1 text-xs font-medium transition-all ${
                  onlyStrongMatch
                    ? "border-white bg-white text-blue-700"
                    : "border-white/30 bg-white/10 text-white hover:bg-white/20"
                }`}
              >
                Kandidat Sangat Kuat
              </button>
            </div>
          </div>
        </section>

        {/* Konten Utama */}
        <section className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-10">
          {/* Notifikasi Awal (menggantikan kotak Lowongan kerja tersimpan di kanan) */}
          {showWelcomeNotif && (
            <div
              role="status"
              className="mb-8 flex items-start justify-between gap-4 rounded-2xl border border-blue-100 bg-blue-50/70 px-5 py-4 text-sm text-slate-700"
            >
              <div className="flex items-start gap-3.5">
                <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-blue-600 text-white">
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    className="h-4 w-4"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z" />
                  </svg>
                </div>
                <div>
                  <p className="font-display font-semibold text-slate-900">
                    Lowongan kerja tersimpan
                  </p>
                  <p className="mt-0.5 text-xs leading-relaxed text-slate-600 sm:text-sm">
                    Gunakan tombol <strong>Simpan</strong> di setiap lowongan
                    kerja guna menyimpannya untuk lain waktu. Nantinya setelah
                    sistem akun aktif, daftar tersimpan akan otomatis sinkron di
                    semua perangkatmu saat sudah{" "}
                    <Link
                      href="/login"
                      className="font-semibold text-blue-600 hover:underline"
                    >
                      login
                    </Link>
                    .
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setShowWelcomeNotif(false)}
                aria-label="Tutup notifikasi"
                className="cursor-pointer rounded-full p-1 text-slate-400 transition-colors hover:bg-blue-100/70 hover:text-slate-700"
              >
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  className="h-4 w-4"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <line x1="18" y1="6" x2="6" y2="18" />
                  <line x1="6" y1="6" x2="18" y2="18" />
                </svg>
              </button>
            </div>
          )}

          {/* Header Daftar Lowongan */}
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900">
                Direkomendasikan
              </h1>
              <span
                title="Rekomendasi lowongan berdasarkan kecocokan profil AI"
                className="inline-flex h-5 w-5 items-center justify-center rounded-full border border-slate-300 text-[11px] font-semibold text-slate-500"
              >
                i
              </span>
            </div>

            <div className="flex items-center gap-4 text-xs text-slate-500">
              <span>{savedIds.length} tersimpan</span>
              {hiddenIds.length > 0 && (
                <button
                  type="button"
                  onClick={() => setHiddenIds([])}
                  className="cursor-pointer font-semibold text-blue-600 hover:underline"
                >
                  Tampilkan {hiddenIds.length} yang disembunyikan
                </button>
              )}
            </div>
          </div>

          {/* Grid 2 Kolom ke Samping */}
          {visibleJobs.length === 0 ? (
            <div className="mt-6 rounded-2xl border border-dashed border-slate-200 bg-slate-50/50 p-12 text-center">
              <p className="font-display text-base font-semibold text-slate-800">
                Tidak ada lowongan yang sesuai filter
              </p>
              <button
                type="button"
                onClick={() => {
                  setKeyword("");
                  setLocation("");
                  setSelectedWorkType("Semua");
                  setOnlyStrongMatch(false);
                  setHiddenIds([]);
                }}
                className="mt-3 cursor-pointer text-xs font-semibold text-blue-600 hover:underline"
              >
                Reset semua filter
              </button>
            </div>
          ) : (
            <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2">
              {visibleJobs.map((job) => {
                const isSaved = savedIds.includes(job.id);
                return (
                  <article
                    key={job.id}
                    className="group flex flex-col justify-between rounded-[1.75rem] border border-slate-200/80 bg-white p-6 shadow-[0_10px_32px_rgba(15,23,42,0.04)] transition-all duration-200 hover:-translate-y-0.5 hover:border-blue-200 hover:shadow-[0_16px_40px_rgba(37,99,235,0.09)]"
                  >
                    <div>
                      {/* Top Row: Logo Bulat + Sembunyikan + Save/Saved */}
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-full border border-slate-200/80 bg-white p-2 shadow-xs">
                          <Image
                            src={job.logo}
                            alt={job.company}
                            width={40}
                            height={40}
                            className="h-full w-full object-contain"
                          />
                        </div>

                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => hideJob(job.id)}
                            title="Sembunyikan lowongan ini"
                            aria-label={`Sembunyikan ${job.title}`}
                            className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-400 transition-colors hover:border-slate-300 hover:text-slate-700"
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
                              <line x1="18" y1="6" x2="6" y2="18" />
                              <line x1="6" y1="6" x2="18" y2="18" />
                            </svg>
                          </button>

                          <button
                            type="button"
                            onClick={() => toggleSave(job.id)}
                            aria-label={`Simpan ${job.title}`}
                            className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-all active:scale-95 ${
                              isSaved
                                ? "border-blue-200 bg-blue-50 text-blue-700"
                                : "border-slate-200 bg-white text-slate-600 hover:border-blue-200 hover:text-blue-600"
                            }`}
                          >
                            <span>{isSaved ? "Saved" : "Save"}</span>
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

                      {/* Perusahaan + Waktu Posting */}
                      <div className="mt-4 flex flex-wrap items-center gap-2 text-xs">
                        <span className="font-semibold text-slate-800">
                          {job.company}
                        </span>
                        <span className="text-slate-400">{job.postedAt}</span>
                      </div>

                      {/* Judul Posisi */}
                      <h2 className="mt-1 font-display text-lg font-bold tracking-tight text-slate-900 transition-colors group-hover:text-blue-600">
                        {job.title}
                      </h2>

                      {/* Badges Minimalis */}
                      <div className="mt-3.5 flex flex-wrap items-center gap-2">
                        <span className="rounded-lg bg-slate-100/90 px-2.5 py-1 text-[11px] font-medium text-slate-700">
                          {job.workType}
                        </span>
                        {job.isNewForYou && (
                          <span className="rounded-lg border border-emerald-200/70 bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-emerald-700">
                            Baru untuk kamu
                          </span>
                        )}
                        {job.matchBadge && (
                          <span
                            className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold ${
                              job.matchBadge === "Kandidat yang sangat kuat"
                                ? "border border-blue-200 bg-blue-50 text-blue-700"
                                : "border border-sky-200 bg-sky-50 text-sky-700"
                            }`}
                          >
                            {job.matchBadge}
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Footer Card: Gaji + Lokasi di kiri, Apply now di kanan */}
                    <div className="mt-7 flex items-end justify-between gap-3 border-t border-slate-100 pt-4">
                      <div>
                        <p className="font-display text-base font-bold text-slate-900">
                          {job.salary || "Gaji Kompetitif"}
                        </p>
                        <p className="mt-0.5 text-xs text-slate-400">
                          {job.location}
                        </p>
                      </div>

                      <Link
                        href="/lowongan/1?from=cari-lowongan"
                        className="group/btn inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2.5 text-xs font-semibold text-white shadow-sm shadow-slate-900/15 transition-all duration-200 group-hover:bg-blue-600 group-hover:shadow-blue-600/25 hover:!bg-blue-700 active:scale-95"
                      >
                        <span>Apply now</span>
                        <svg
                          viewBox="0 0 24 24"
                          fill="none"
                          className="h-3.5 w-3.5 transition-transform duration-200 group-hover/btn:translate-x-0.5"
                          stroke="currentColor"
                          strokeWidth="2.3"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          aria-hidden="true"
                        >
                          <path d="M5 12h14" />
                          <path d="m12 5 7 7-7 7" />
                        </svg>
                      </Link>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      </main>

      <Footer />
    </div>
  );
}
