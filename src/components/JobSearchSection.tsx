"use client";

import Image from "next/image";
import { useMemo, useState } from "react";

type JobItem = {
  id: string;
  company: string;
  title: string;
  location: string;
  category: string;
  salary: string;
  postedAt: string;
  isNew?: boolean;
  isPriority?: boolean;
  tags: string[];
};

const DUMMY_JOBS: JobItem[] = [
  {
    id: "1",
    company: "PT Wowrack Indonesia",
    title: "Frontend Developer",
    location: "Jakarta Selatan",
    category: "Frontend",
    salary: "Rp 7 – 11 Juta",
    postedAt: "12 jam yang lalu",
    isNew: true,
    tags: ["Full Time", "1–3 Tahun", "Next.js & TypeScript"],
  },
  {
    id: "2",
    company: "PT Wowrack Indonesia",
    title: "Backend Developer",
    location: "Surabaya",
    category: "Backend",
    salary: "Rp 8 – 13 Juta",
    postedAt: "18 jam yang lalu",
    isNew: true,
    isPriority: true,
    tags: ["Full Time", "1–3 Tahun", "Node.js & Go", "REST API"],
  },
  {
    id: "3",
    company: "PT Wowrack Indonesia",
    title: "Database Engineer",
    location: "Bandung",
    category: "Database",
    salary: "Rp 9 – 14 Juta",
    postedAt: "1 hari yang lalu",
    isNew: true,
    tags: ["Full Time", "2–4 Tahun", "PostgreSQL & Redis"],
  },
  {
    id: "4",
    company: "PT Wowrack Indonesia",
    title: "DevOps Engineer",
    location: "Jakarta Pusat",
    category: "DevOps",
    salary: "Rp 10 – 16 Juta",
    postedAt: "1 hari yang lalu",
    isNew: true,
    isPriority: true,
    tags: ["Hybrid", "2–5 Tahun", "Docker & Kubernetes", "Cloud"],
  },
  {
    id: "5",
    company: "PT Wowrack Indonesia",
    title: "UI/UX Product Designer",
    location: "Yogyakarta",
    category: "UI/UX Design",
    salary: "Rp 6 – 9 Juta",
    postedAt: "2 hari yang lalu",
    tags: ["Remote", "Fresh Graduate – 2 Tahun", "Figma & Design System"],
  },
  {
    id: "6",
    company: "PT Wowrack Indonesia",
    title: "AI & Data Analyst",
    location: "Jakarta Barat",
    category: "Data & AI",
    salary: "Rp 8.5 – 13 Juta",
    postedAt: "2 hari yang lalu",
    isNew: true,
    tags: ["Full Time", "1–3 Tahun", "Python & SQL", "Machine Learning"],
  },
];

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

export function JobSearchSection() {
  const [keyword, setKeyword] = useState("");
  const [location, setLocation] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("Semua");
  const [savedIds, setSavedIds] = useState<string[]>([]);

  const filteredJobs = useMemo(() => {
    const q = keyword.trim().toLowerCase();
    const loc = location.trim().toLowerCase();

    return DUMMY_JOBS.filter((job) => {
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
      <div className="relative overflow-hidden bg-gradient-to-r from-blue-700 via-blue-600 to-sky-500 px-4 py-14 sm:px-6 lg:px-10">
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
                  htmlFor="job-keyword"
                  className="block text-[11px] font-semibold text-slate-700"
                >
                  Posisi atau kata kunci
                </label>
                <input
                  id="job-keyword"
                  type="text"
                  value={keyword}
                  onChange={(e) => setKeyword(e.target.value)}
                  placeholder="Contoh: Frontend, DevOps, Backend"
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
                  htmlFor="job-location"
                  className="block text-[11px] font-semibold text-slate-700"
                >
                  Lokasi
                </label>
                <input
                  id="job-location"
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
          <div className="mt-7 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
            {filteredJobs.map((job) => {
              const isSaved = savedIds.includes(job.id);
              return (
                <article
                  key={job.id}
                  className="group flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-white p-5 transition-all hover:-translate-y-0.5 hover:border-blue-200 hover:shadow-[0_14px_34px_rgba(37,99,235,0.08)]"
                >
                  <div>
                    {/* Header Card: Logo + Perusahaan + Posisi + Aksi */}
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-start gap-3.5">
                        <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-slate-100 bg-white p-1">
                          <Image
                            src="/logo_industri/WOWRACK-Logo.jpg"
                            alt={job.company}
                            width={48}
                            height={48}
                            className="h-full w-full object-contain"
                          />
                        </div>
                        <div>
                          <p className="text-xs font-medium text-blue-600">
                            {job.company}
                          </p>
                          <h4 className="font-display mt-0.5 text-base font-bold text-slate-900 transition-colors group-hover:text-blue-600">
                            {job.title}
                          </h4>
                          <p className="mt-1 flex items-center gap-1 text-xs text-slate-500">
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
                            <span>{job.location}</span>
                          </p>
                        </div>
                      </div>

                      {/* Tombol Simpan */}
                      <button
                        type="button"
                        onClick={() => toggleSave(job.id)}
                        aria-label={`Simpan lowongan ${job.title}`}
                        className={`flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full border transition-colors ${
                          isSaved
                            ? "border-blue-200 bg-blue-50 text-blue-600"
                            : "border-slate-200 text-slate-400 hover:border-blue-200 hover:text-blue-600"
                        }`}
                      >
                        <svg
                          viewBox="0 0 24 24"
                          fill={isSaved ? "currentColor" : "none"}
                          className="h-4 w-4"
                          stroke="currentColor"
                          strokeWidth="1.9"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          aria-hidden="true"
                        >
                          <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
                        </svg>
                      </button>
                    </div>

                    {/* Tags */}
                    <div className="mt-4 flex flex-wrap gap-1.5">
                      {job.isPriority && (
                        <span className="rounded-md bg-blue-600 px-2 py-1 text-[11px] font-semibold text-white">
                          Prioritas
                        </span>
                      )}
                      {job.tags.map((tag) => (
                        <span
                          key={tag}
                          className="rounded-md border border-blue-100/80 bg-blue-50/70 px-2.5 py-1 text-[11px] font-medium text-slate-700"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Footer Card: Gaji + Waktu */}
                  <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-3.5 text-xs">
                    <span className="flex items-center gap-1.5 font-semibold text-slate-900">
                      <svg
                        viewBox="0 0 24 24"
                        fill="none"
                        className="h-4 w-4 text-slate-400"
                        stroke="currentColor"
                        strokeWidth="1.9"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden="true"
                      >
                        <rect x="2" y="6" width="20" height="12" rx="2" />
                        <circle cx="12" cy="12" r="2.5" />
                      </svg>
                      {job.salary}
                    </span>

                    <div className="flex items-center gap-2">
                      {job.isNew && (
                        <span className="rounded-md bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-700">
                          Baru
                        </span>
                      )}
                      <span className="text-slate-400">{job.postedAt}</span>
                    </div>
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
