"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";
import { LATEST_JOBS } from "@/data/latestJobs";

const CATEGORIES = [
  "Semua",
  "Frontend",
  "Backend",
  "Database",
  "DevOps",
  "UI/UX Design",
  "Data & AI",
];

const POPULAR_SEARCHES = [
  "Frontend",
  "Backend",
  "DevOps",
  "Fresh Graduate",
  "Remote",
];

const DEFAULT_ROLE_SUGGESTIONS = [
  "Frontend Developer",
  "Backend Developer",
  "Fullstack Developer",
  "UI/UX Designer",
  "Data Analyst",
  "DevOps Engineer",
  "Database Engineer",
  "Product Manager",
  "Digital Marketing",
];

const DEFAULT_CITY_SUGGESTIONS = [
  "Jakarta Selatan",
  "Jakarta Pusat",
  "Jakarta Barat",
  "Surabaya",
  "Sidoarjo",
  "Bandung",
  "Yogyakarta",
  "Malang",
  "Semarang",
  "Tangerang",
  "Bekasi",
  "Remote",
];

export function JobSearchSection() {
  const [keyword, setKeyword] = useState("");
  const [location, setLocation] = useState("");
  const [keywordOpen, setKeywordOpen] = useState(false);
  const [locationOpen, setLocationOpen] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState("Semua");
  const [savedIds, setSavedIds] = useState<string[]>([]);

  const keywordSuggestions = useMemo(() => {
    const pool = Array.from(
      new Set([
        ...LATEST_JOBS.map((j) => j.title),
        ...LATEST_JOBS.map((j) => j.company),
        ...DEFAULT_ROLE_SUGGESTIONS,
      ])
    ).filter(Boolean);
    const q = keyword.trim().toLowerCase();
    const matched = q
      ? pool.filter((item) => item.toLowerCase().includes(q))
      : pool;
    return matched.slice(0, 6);
  }, [keyword]);

  const locationSuggestions = useMemo(() => {
    const pool = Array.from(
      new Set([
        ...LATEST_JOBS.map((j) => j.location),
        ...DEFAULT_CITY_SUGGESTIONS,
      ])
    ).filter(Boolean);
    const q = location.trim().toLowerCase();
    const matched = q
      ? pool.filter((item) => item.toLowerCase().includes(q))
      : pool;
    return matched.slice(0, 6);
  }, [location]);

  const filteredJobs = useMemo(() => {
    const q = keyword.trim().toLowerCase();
    const loc = location.trim().toLowerCase();

    return LATEST_JOBS.filter((job) => {
      const matchCategory =
        selectedCategory === "Semua" || job.category === selectedCategory;

      const matchKeyword =
        !q ||
        job.title.toLowerCase().includes(q) ||
        job.company.toLowerCase().includes(q) ||
        job.tags.some((tag) => tag.toLowerCase().includes(q));

      const matchLocation =
        !loc || job.location.toLowerCase().includes(loc);

      return matchCategory && matchKeyword && matchLocation;
    }).slice(0, 6);
  }, [keyword, location, selectedCategory]);

  const toggleSave = (id: string) => {
    setSavedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  return (
    <section id="pencari-kerja" className="bg-white pb-24">
      {/* Banner Pencarian Biru */}
      <div className="relative overflow-x-clip bg-gradient-to-r from-blue-700 via-blue-600 to-sky-500 px-4 py-14 sm:px-6 lg:px-10">
        {/* Aset hiasan pojok kanan mentok */}
        <Image
          src="/AssetPojokKananSearch.png"
          alt=""
          width={300}
          height={220}
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 right-0 hidden h-auto w-56 -translate-y-1/2 object-contain object-right lg:block xl:w-72"
        />

        <div className="relative z-10 mx-auto max-w-5xl text-center">
          <h2 className="font-display text-2xl font-bold tracking-tight text-white sm:text-4xl">
            Cari Loker Terbaru di Seluruh Indonesia
          </h2>
          <p className="mt-2.5 text-sm text-blue-100 sm:text-base">
            Ketik posisi yang kamu incar, pilih kota, lalu temukan kecocokan
            terbaik dengan dukungan AI.
          </p>

          {/* Search Bar Kapsul Putih */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              setKeywordOpen(false);
              setLocationOpen(false);
            }}
            className="relative z-30 mx-auto mt-8 flex max-w-4xl flex-col items-stretch gap-2 rounded-2xl bg-white p-2 shadow-[0_16px_40px_rgba(15,23,42,0.14)] sm:flex-row sm:items-center sm:rounded-full sm:p-2"
          >
            {/* Input Posisi */}
            <div className="relative flex flex-1 items-center gap-3 px-4 py-2 text-left">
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
                  htmlFor="job-keyword"
                  className="block text-[11px] font-semibold text-slate-700"
                >
                  Posisi atau kata kunci
                </label>
                <input
                  id="job-keyword"
                  type="text"
                  autoComplete="off"
                  value={keyword}
                  onFocus={() => setKeywordOpen(true)}
                  onBlur={() => setKeywordOpen(false)}
                  onChange={(e) => {
                    setKeyword(e.target.value);
                    setKeywordOpen(true);
                  }}
                  placeholder="Contoh: Frontend, DevOps, Backend"
                  className="w-full bg-transparent text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none"
                />
              </div>

              {keywordOpen && keywordSuggestions.length > 0 && (
                <ul
                  role="listbox"
                  aria-label="Saran posisi atau kata kunci"
                  className="absolute top-full left-0 z-40 mt-3 w-full overflow-hidden rounded-2xl border border-slate-200/90 bg-white py-1.5 text-left shadow-[0_18px_40px_rgba(15,23,42,0.14)]"
                >
                  <li className="px-4 py-1 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                    Saran Pencarian
                  </li>
                  {keywordSuggestions.map((option) => (
                    <li key={option}>
                      <button
                        type="button"
                        onMouseDown={(e) => {
                          e.preventDefault();
                          setKeyword(option);
                          setKeywordOpen(false);
                        }}
                        className="flex w-full cursor-pointer items-center gap-2.5 px-4 py-2 text-left text-xs font-medium text-slate-700 transition-colors hover:bg-blue-50 hover:text-blue-700 sm:text-sm"
                      >
                        <svg
                          viewBox="0 0 24 24"
                          fill="none"
                          className="h-3.5 w-3.5 shrink-0 text-slate-400"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          aria-hidden="true"
                        >
                          <circle cx="11" cy="11" r="7" />
                          <path d="M21 21l-4.35-4.35" />
                        </svg>
                        <span className="truncate">{option}</span>
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className="hidden h-9 w-px bg-slate-200 sm:block" />

            {/* Input Lokasi */}
            <div className="relative flex flex-1 items-center gap-3 border-t border-slate-100 px-4 py-2 text-left sm:border-t-0">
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
                  htmlFor="job-location"
                  className="block text-[11px] font-semibold text-slate-700"
                >
                  Lokasi
                </label>
                <input
                  id="job-location"
                  type="text"
                  autoComplete="off"
                  value={location}
                  onFocus={() => setLocationOpen(true)}
                  onBlur={() => setLocationOpen(false)}
                  onChange={(e) => {
                    setLocation(e.target.value);
                    setLocationOpen(true);
                  }}
                  placeholder="Kota atau provinsi"
                  className="w-full bg-transparent text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none"
                />
              </div>

              {locationOpen && locationSuggestions.length > 0 && (
                <ul
                  role="listbox"
                  aria-label="Saran kota atau lokasi"
                  className="absolute top-full left-0 z-40 mt-3 w-full overflow-hidden rounded-2xl border border-slate-200/90 bg-white py-1.5 text-left shadow-[0_18px_40px_rgba(15,23,42,0.14)]"
                >
                  <li className="px-4 py-1 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                    Kota / Lokasi
                  </li>
                  {locationSuggestions.map((city) => (
                    <li key={city}>
                      <button
                        type="button"
                        onMouseDown={(e) => {
                          e.preventDefault();
                          setLocation(city);
                          setLocationOpen(false);
                        }}
                        className="flex w-full cursor-pointer items-center gap-2.5 px-4 py-2 text-left text-xs font-medium text-slate-700 transition-colors hover:bg-blue-50 hover:text-blue-700 sm:text-sm"
                      >
                        <svg
                          viewBox="0 0 24 24"
                          fill="none"
                          className="h-3.5 w-3.5 shrink-0 text-slate-400"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          aria-hidden="true"
                        >
                          <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
                          <circle cx="12" cy="10" r="3" />
                        </svg>
                        <span className="truncate">{city}</span>
                      </button>
                    </li>
                  ))}
                </ul>
              )}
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
        </div>
      </div>

      {/* Daftar Lowongan Kerja Terbaru */}
      <div className="mx-auto mt-12 max-w-7xl px-4 sm:px-6 lg:px-10">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <h3 className="font-display text-2xl font-bold tracking-tight text-slate-900">
            Lowongan Kerja Terbaru
          </h3>
          {(keyword || location || selectedCategory !== "Semua") && (
            <button
              type="button"
              onClick={() => {
                setKeyword("");
                setLocation("");
                setSelectedCategory("Semua");
              }}
              className="w-fit cursor-pointer text-xs font-semibold text-blue-600 hover:underline"
            >
              Reset filter
            </button>
          )}
        </div>

        {/* Filter Kategori */}
        <div className="mt-5 flex flex-wrap items-center gap-2.5">
          {CATEGORIES.map((category) => {
            const active = selectedCategory === category;
            return (
              <button
                key={category}
                type="button"
                onClick={() => setSelectedCategory(category)}
                className={`cursor-pointer rounded-full border px-4 py-1.5 text-xs font-medium transition-all ${
                  active
                    ? "border-blue-600 bg-blue-600 text-white shadow-sm shadow-blue-600/20"
                    : "border-slate-200 bg-white text-slate-600 hover:border-blue-300 hover:text-blue-600"
                }`}
              >
                {category}
              </button>
            );
          })}
        </div>

        {/* Grid 3 Kolom Maksimal 6 Card */}
        {filteredJobs.length === 0 ? (
          <div className="mt-8 rounded-2xl border border-dashed border-slate-200 bg-slate-50/50 p-10 text-center">
            <p className="font-display text-base font-semibold text-slate-800">
              Lowongan tidak ditemukan
            </p>
            <p className="mt-1 text-sm text-slate-500">
              Coba ubah kata kunci atau pilih kategori lain.
            </p>
          </div>
        ) : (
          <div className="mt-7 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {filteredJobs.map((job) => {
              const isSaved = savedIds.includes(job.id);
              return (
                <article
                  key={job.id}
                  className="group flex flex-col justify-between rounded-[1.75rem] border border-slate-200/80 bg-white p-6 shadow-[0_10px_32px_rgba(15,23,42,0.04)] transition-all duration-200 hover:-translate-y-0.5 hover:border-blue-200 hover:shadow-[0_16px_40px_rgba(37,99,235,0.09)]"
                >
                  <div>
                    {/* Top Row: Logo Bulat + Tombol Save/Saved */}
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-full border border-slate-200/80 bg-white p-2 shadow-xs">
                        <Image
                          src="/logo_industri/WOWRACK-Logo.jpg"
                          alt={job.company}
                          width={40}
                          height={40}
                          className="h-full w-full object-contain"
                        />
                      </div>

                      <button
                        type="button"
                        onClick={() => toggleSave(job.id)}
                        aria-label={`Simpan lowongan ${job.title}`}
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

                    {/* Perusahaan + Waktu Posting */}
                    <div className="mt-4 flex flex-wrap items-center gap-2 text-xs">
                      <span className="font-semibold text-slate-800">
                        {job.company}
                      </span>
                      <span className="text-slate-400">{job.postedAt}</span>
                    </div>

                    {/* Judul Posisi */}
                    <h4 className="mt-1 font-display text-lg font-bold tracking-tight text-slate-900 transition-colors group-hover:text-blue-600">
                      {job.title}
                    </h4>

                    {/* Tags Minimalis */}
                    <div className="mt-3.5 flex flex-wrap gap-2">
                      {job.isPriority && (
                        <span className="rounded-lg border border-blue-200 bg-blue-50 px-2.5 py-1 text-[11px] font-semibold text-blue-700">
                          Prioritas
                        </span>
                      )}
                      {job.tags.slice(0, 3).map((tag) => (
                        <span
                          key={tag}
                          className="rounded-lg bg-slate-100/90 px-2.5 py-1 text-[11px] font-medium text-slate-700"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Footer Card: Gaji + Lokasi di kiri, Tombol Lamar di kanan */}
                  <div className="mt-7 flex items-end justify-between gap-3 border-t border-slate-100 pt-4">
                    <div>
                      <p className="font-display text-base font-bold text-slate-900">
                        {job.salary}
                      </p>
                      <p className="mt-0.5 text-xs text-slate-400">
                        {job.location}
                      </p>
                    </div>

                    <Link
                      href={`/lowongan/${job.id}?from=landing`}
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
      </div>
    </section>
  );
}
