"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";

const CATEGORIES = [
  "Semua",
  "Frontend",
  "Backend",
  "Database",
  "DevOps",
  "UI/UX Design",
  "Data & AI",
];

// Kata kunci untuk menebak kategori lowongan dari judulnya
// (skema Job tidak menyimpan kolom kategori).
const CATEGORY_RULES: { label: string; keywords: string[] }[] = [
  {
    label: "Frontend",
    keywords: [
      "frontend",
      "front-end",
      "front end",
      "react",
      "next",
      "vue",
      "angular",
      "svelte",
      "web developer",
      "ui engineer",
    ],
  },
  {
    label: "Backend",
    keywords: [
      "backend",
      "back-end",
      "back end",
      "node",
      "golang",
      " go ",
      "java",
      "php",
      "laravel",
      "django",
      "spring",
      "api",
      "microservice",
    ],
  },
  {
    label: "Database",
    keywords: ["database", "dba", " sql ", "postgres", "mysql", "mongodb", "redis"],
  },
  {
    label: "DevOps",
    keywords: [
      "devops",
      "sre",
      "cloud",
      "kubernetes",
      "docker",
      "terraform",
      "infrastructure",
      "system engineer",
    ],
  },
  {
    label: "UI/UX Design",
    keywords: ["ui/ux", "ui ux", "uiux", "designer", " design", "figma", "product design", " ux"],
  },
  {
    label: "Data & AI",
    keywords: [
      " data",
      " ai ",
      "machine learning",
      " ml ",
      "analyst",
      "scientist",
      "llm",
      "nlp",
    ],
  },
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

const MAX_LANDING_SEARCHES = 2;
const NEW_JOB_WINDOW_DAYS = 7;

type ApiJob = {
  id?: unknown;
  title?: unknown;
  location?: unknown;
  workType?: unknown;
  workplaceOption?: unknown;
  salary?: unknown;
  adTier?: unknown;
  publishedAt?: unknown;
  companyName?: unknown;
  companyLogoUrl?: unknown;
};

type JobCard = {
  id: string;
  title: string;
  company: string;
  logoUrl: string | null;
  workType: string;
  workplaceOption: string;
  location: string;
  salary: string | null;
  postedAt: string;
  publishedAtIso: string;
  isPriority: boolean;
  category: string;
};

type LoadStatus = "loading" | "ready" | "error";

function text(value: unknown, fallback = ""): string {
  return typeof value === "string" && value.trim() ? value.trim() : fallback;
}

/** Jarak waktu dalam bahasa Indonesia, mis. "2 hari yang lalu". */
function relativeTime(iso: string): string {
  const then = new Date(iso).getTime();
  if (Number.isNaN(then)) return "";
  const diff = Date.now() - then;
  const days = Math.floor(diff / 86_400_000);
  if (days <= 0) {
    const hours = Math.floor(diff / 3_600_000);
    return hours <= 0 ? "Baru saja" : `${hours} jam yang lalu`;
  }
  if (days === 1) return "1 hari yang lalu";
  if (days < 30) return `${days} hari yang lalu`;
  const months = Math.floor(days / 30);
  if (months < 12) return `${months} bulan yang lalu`;
  return `${Math.floor(months / 12)} tahun yang lalu`;
}

/** Menebak kategori dari judul lowongan. */
function inferCategory(title: string): string {
  const haystack = ` ${title.toLowerCase()} `;
  for (const rule of CATEGORY_RULES) {
    if (rule.keywords.some((keyword) => haystack.includes(keyword))) {
      return rule.label;
    }
  }
  return "Lainnya";
}

/** Mengubah baris /api/jobs/public menjadi bentuk kartu landing. */
function toJobCard(item: ApiJob): JobCard | null {
  const id = text(item.id);
  const title = text(item.title);
  if (!id || !title) return null;

  const publishedAt = text(item.publishedAt);

  return {
    id,
    title,
    company: text(item.companyName, "Perusahaan"),
    logoUrl:
      typeof item.companyLogoUrl === "string" ? item.companyLogoUrl : null,
    workType: text(item.workType, "Full Time"),
    workplaceOption: text(item.workplaceOption, "On-site"),
    location: text(item.location, "Indonesia"),
    salary: typeof item.salary === "string" ? item.salary : null,
    postedAt: relativeTime(publishedAt),
    publishedAtIso: publishedAt,
    isPriority: item.adTier === "unggulan",
    category: inferCategory(title),
  };
}

/** True bila lowongan dipublikasikan dalam 7 hari terakhir. */
function isNewlyPublished(iso: string): boolean {
  const then = new Date(iso).getTime();
  if (Number.isNaN(then)) return false;
  return Date.now() - then <= NEW_JOB_WINDOW_DAYS * 86_400_000;
}

export function JobSearchSection() {
  const router = useRouter();
  const [keyword, setKeyword] = useState("");
  const [location, setLocation] = useState("");
  const [keywordOpen, setKeywordOpen] = useState(false);
  const [locationOpen, setLocationOpen] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState("Semua");
  const [savedIds, setSavedIds] = useState<string[]>([]);
  const [jobs, setJobs] = useState<JobCard[]>([]);
  const [status, setStatus] = useState<LoadStatus>("loading");
  const [searchCount, setSearchCount] = useState(0);

  useEffect(() => {
    let cancelled = false;

    fetch("/api/jobs/public")
      .then((response) => {
        if (!response.ok) throw new Error("Gagal memuat lowongan.");
        return response.json();
      })
      .then((data: { jobs?: ApiJob[] }) => {
        if (cancelled) return;
        const list = Array.isArray(data.jobs)
          ? data.jobs
              .map(toJobCard)
              .filter((job): job is JobCard => job !== null)
          : [];
        setJobs(list);
        setStatus("ready");
      })
      .catch(() => {
        if (!cancelled) setStatus("error");
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const keywordSuggestions = useMemo(() => {
    const pool = Array.from(
      new Set([
        ...jobs.map((j) => j.title),
        ...jobs.map((j) => j.company),
        ...DEFAULT_ROLE_SUGGESTIONS,
      ])
    ).filter(Boolean);
    const q = keyword.trim().toLowerCase();
    const matched = q
      ? pool.filter((item) => item.toLowerCase().includes(q))
      : pool;
    return matched.slice(0, 6);
  }, [jobs, keyword]);

  const locationSuggestions = useMemo(() => {
    const pool = Array.from(
      new Set([
        ...jobs.map((j) => j.location),
        ...DEFAULT_CITY_SUGGESTIONS,
      ])
    ).filter(Boolean);
    const q = location.trim().toLowerCase();
    const matched = q
      ? pool.filter((item) => item.toLowerCase().includes(q))
      : pool;
    return matched.slice(0, 6);
  }, [jobs, location]);

  const filteredJobs = useMemo(() => {
    const q = keyword.trim().toLowerCase();
    const loc = location.trim().toLowerCase();

    return jobs
      .filter((job) => {
        const matchCategory =
          selectedCategory === "Semua" || job.category === selectedCategory;

        const matchKeyword =
          !q ||
          job.title.toLowerCase().includes(q) ||
          job.company.toLowerCase().includes(q) ||
          job.workType.toLowerCase().includes(q) ||
          job.workplaceOption.toLowerCase().includes(q) ||
          job.location.toLowerCase().includes(q);

        const matchLocation = !loc || job.location.toLowerCase().includes(loc);

        return matchCategory && matchKeyword && matchLocation;
      })
      .slice(0, 6);
  }, [jobs, keyword, location, selectedCategory]);

  const toggleSave = (id: string) => {
    setSavedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const goToFullSearch = () => {
    const params = new URLSearchParams();
    if (keyword.trim()) params.set("q", keyword.trim());
    if (location.trim()) params.set("loc", location.trim());
    const query = params.toString();
    router.push(`/cari-lowongan${query ? `?${query}` : ""}`);
  };

  // Batas 2x pencarian di landing page; aksi ke-3 dialihkan ke /cari-lowongan.
  const handleSearch = () => {
    const nextCount = searchCount + 1;
    if (nextCount > MAX_LANDING_SEARCHES) {
      goToFullSearch();
      return;
    }
    setSearchCount(nextCount);
  };

  const hasFilter = Boolean(keyword || location || selectedCategory !== "Semua");
  const remainingSearches = Math.max(0, MAX_LANDING_SEARCHES - searchCount);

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
              handleSearch();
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

          {/* Info batas pencarian di landing page */}
          <p className="mt-3 text-xs text-blue-100">
            {remainingSearches > 0
              ? `Sisa ${remainingSearches} pencarian di halaman ini. Selanjutnya otomatis diarahkan ke halaman Cari Lowongan.`
              : "Pencarian berikutnya akan membuka halaman Cari Lowongan."}
          </p>

          {/* Paling sering dicari */}
          <div className="mt-4 flex flex-wrap items-center justify-center gap-x-4 gap-y-2 text-xs text-blue-100">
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
          {hasFilter && (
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
        {status === "loading" ? (
          <div className="mt-7 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {[0, 1, 2, 3, 4, 5].map((item) => (
              <div
                key={item}
                className="h-64 animate-pulse rounded-[1.75rem] border border-slate-200/80 bg-slate-50"
              />
            ))}
          </div>
        ) : status === "error" ? (
          <div className="mt-8 rounded-2xl border border-dashed border-rose-200 bg-rose-50/50 p-10 text-center">
            <p className="font-display text-base font-semibold text-slate-800">
              Gagal memuat lowongan terbaru
            </p>
            <p className="mt-1 text-sm text-slate-500">
              Periksa koneksi lalu muat ulang halaman.
            </p>
          </div>
        ) : filteredJobs.length === 0 ? (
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
              const isNew = isNewlyPublished(job.publishedAtIso);
              return (
                <article
                  key={job.id}
                  className="group flex flex-col justify-between rounded-[1.75rem] border border-slate-200/80 bg-white p-6 shadow-[0_10px_32px_rgba(15,23,42,0.04)] transition-all duration-200 hover:-translate-y-0.5 hover:border-blue-200 hover:shadow-[0_16px_40px_rgba(37,99,235,0.09)]"
                >
                  <div>
                    {/* Top Row: Logo Bulat + Tombol Save/Saved */}
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-full border border-slate-200/80 bg-white p-1 shadow-xs">
                        {job.logoUrl ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={job.logoUrl}
                            alt={`Logo ${job.company}`}
                            className="h-full w-full object-contain"
                          />
                        ) : (
                          <svg
                            viewBox="0 0 24 24"
                            fill="none"
                            className="h-6 w-6 text-slate-400"
                            stroke="currentColor"
                            strokeWidth="1.8"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            aria-hidden="true"
                          >
                            <path d="M3 21h18" />
                            <path d="M5 21V5a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v16" />
                            <path d="M15 21V9a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v12" />
                            <path d="M9 7h1M9 11h1M9 15h1" />
                          </svg>
                        )}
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
                      {isNew && (
                        <span className="rounded-lg border border-emerald-200/70 bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-emerald-700">
                          Baru untuk kamu
                        </span>
                      )}
                      <span className="rounded-lg bg-slate-100/90 px-2.5 py-1 text-[11px] font-medium text-slate-700">
                        {job.workType}
                      </span>
                      <span className="rounded-lg bg-slate-100/90 px-2.5 py-1 text-[11px] font-medium text-slate-700">
                        {job.workplaceOption}
                      </span>
                    </div>
                  </div>

                  {/* Footer Card: Gaji + Lokasi di kiri, Tombol Lamar di kanan */}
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
