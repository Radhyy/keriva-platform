"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";
import { Footer } from "@/components/Footer";
import { Navbar } from "@/components/Navbar";

type IndustrySector =
  | "Semua Sektor"
  | "Teknologi & SaaS"
  | "Cloud & Infrastruktur"
  | "Manufaktur & Distribusi"
  | "Kreatif & Digital"
  | "Keuangan & Fintech";

type CompanyDirectoryItem = {
  id: string;
  name: string;
  sector: Exclude<IndustrySector, "Semua Sektor">;
  logo: string;
  location: string;
  companySize: string;
  foundedYear: string;
  verified: boolean;
  openJobs: number;
  tagline: string;
  about: string;
  highlights: string[];
  benefits: string[];
  sampleRoles: string[];
};

const SECTORS: IndustrySector[] = [
  "Semua Sektor",
  "Teknologi & SaaS",
  "Cloud & Infrastruktur",
  "Manufaktur & Distribusi",
  "Kreatif & Digital",
  "Keuangan & Fintech",
];

const SECTOR_SUMMARY: Array<{
  sector: Exclude<IndustrySector, "Semua Sektor">;
  desc: string;
  companiesCount: number;
  openJobsCount: number;
}> = [
  {
    sector: "Teknologi & SaaS",
    desc: "Pengembangan software, AI, dan produk digital skala nasional.",
    companiesCount: 42,
    openJobsCount: 118,
  },
  {
    sector: "Cloud & Infrastruktur",
    desc: "Data center, cloud computing, DevOps, dan keamanan jaringan.",
    companiesCount: 19,
    openJobsCount: 54,
  },
  {
    sector: "Manufaktur & Distribusi",
    desc: "Supply chain modern, logistik, dan otomasi operasional industri.",
    companiesCount: 31,
    openJobsCount: 76,
  },
  {
    sector: "Kreatif & Digital",
    desc: "Desain produk, branding, media interaktif, dan agensi digital.",
    companiesCount: 27,
    openJobsCount: 63,
  },
];

const COMPANIES: CompanyDirectoryItem[] = [
  {
    id: "wowrack",
    name: "PT Wowrack Indonesia",
    sector: "Cloud & Infrastruktur",
    logo: "/logo_industri/WOWRACK-Logo.jpg",
    location: "Jakarta Selatan",
    companySize: "200 – 500 Karyawan",
    foundedYear: "2001",
    verified: true,
    openJobs: 8,
    tagline: "Mitra layanan cloud, data center, dan managed infrastructure terpercaya.",
    about:
      "PT Wowrack Indonesia menghadirkan solusi cloud computing, colocation data center, dan keamanan siber bagi perusahaan enterprise maupun startup di Asia Tenggara.",
    highlights: ["Cloud", "DevOps", "Kubernetes", "Network Security"],
    benefits: ["Kerja Hybrid", "BPJS & Asuransi Swasta", "Tunjangan Sertifikasi"],
    sampleRoles: ["Cloud & DevOps Engineer", "Frontend Developer", "Network Specialist"],
  },
  {
    id: "nusantara-tech",
    name: "Nusantara Tech Solutions",
    sector: "Teknologi & SaaS",
    logo: "/logo_industri/nusantara-tech.svg",
    location: "Surabaya",
    companySize: "50 – 200 Karyawan",
    foundedYear: "2019",
    verified: true,
    openJobs: 6,
    tagline: "Membangun ekosistem SaaS dan platform analitik berbasis AI untuk bisnis Indonesia.",
    about:
      "Nusantara Tech Solutions berfokus pada pengembangan aplikasi web modern, integrasi ERP cloud, dan automasi alur kerja perusahaan dengan teknologi Next.js serta AI.",
    highlights: ["Next.js", "TypeScript", "PostgreSQL", "AI Automation"],
    benefits: ["Remote-friendly", "Laptop Kerja", "Bonus Kinerja Kuartalan"],
    sampleRoles: ["Fullstack Developer", "Frontend Developer (Next.js)", "QA Engineer"],
  },
  {
    id: "kreasi-digital",
    name: "Kreasi Digital Studio",
    sector: "Kreatif & Digital",
    logo: "/logo_industri/kreasi-digital.svg",
    location: "Yogyakarta",
    companySize: "25 – 50 Karyawan",
    foundedYear: "2020",
    verified: true,
    openJobs: 5,
    tagline: "Studio produk digital yang memadukan desain human-centric dan engineering rapi.",
    about:
      "Kreasi Digital Studio membantu brand dan perusahaan teknologi merancang design system, antarmuka web/mobile, serta kampanye digital berdampak tinggi.",
    highlights: ["UI/UX Design", "Design System", "Figma", "React"],
    benefits: ["Jam Kerja Fleksibel", "Budget Pelatihan", "Retreat Tahunan"],
    sampleRoles: ["UI/UX Product Designer", "Frontend Specialist", "Content Strategist"],
  },
  {
    id: "tirtakencana",
    name: "PT Tirtakencana Tatawarna",
    sector: "Manufaktur & Distribusi",
    logo: "/logo_industri/tirtakencana.svg",
    location: "Surabaya",
    companySize: "1.000+ Karyawan",
    foundedYear: "1977",
    verified: true,
    openJobs: 9,
    tagline: "Jaringan distribusi nasional dengan transformasi sistem ERP dan data real-time.",
    about:
      "Sebagai salah satu distributor bahan bangunan dan cat terbesar di Indonesia, PT Tirtakencana Tatawarna terus memperluas tim IT internal untuk digitalisasi rantai pasok.",
    highlights: ["Web ERP", "Data Warehouse", "SAP Integration", "IT Support"],
    benefits: ["Jenjang Karier Jelas", "Asuransi Kesehatan", "Program Beasiswa"],
    sampleRoles: ["IT Staff (Web Developer)", "Software Engineer Intern", "System Analyst"],
  },
  {
    id: "bukit-inti",
    name: "PT Bukit Inti Makmur Abadi",
    sector: "Manufaktur & Distribusi",
    logo: "/logo_industri/bukit-inti.svg",
    location: "Sidoarjo",
    companySize: "200 – 500 Karyawan",
    foundedYear: "2012",
    verified: true,
    openJobs: 4,
    tagline: "Inovasi operasional berbasis data dan efisiensi produksi modern.",
    about:
      "PT Bukit Inti Makmur Abadi mengandalkan analitik data, pelaporan otomatis, dan sistem inventori terintegrasi untuk menjaga ketepatan distribusi ke seluruh Jawa Timur.",
    highlights: ["Data Analytics", "Backend Node.js", "SQL", "Business Intelligence"],
    benefits: ["Tunjangan Transport", "BPJS Lengkap", "Cuti Tahunan Ekstra"],
    sampleRoles: ["Data Analyst Staff", "Backend Node.js Developer"],
  },
  {
    id: "karya-anugerah",
    name: "PT Karya Anugerah Jaya",
    sector: "Keuangan & Fintech",
    logo: "/logo_industri/karya-anugerah.svg",
    location: "Jakarta Pusat",
    companySize: "100 – 200 Karyawan",
    foundedYear: "2018",
    verified: false,
    openJobs: 4,
    tagline: "Solusi pembayaran digital dan manajemen kas cerdas untuk pelaku UMKM.",
    about:
      "PT Karya Anugerah Jaya mengembangkan aplikasi kasir pintar, rekonsiliasi transaksi otomatis, dan layanan integrasi perbankan bagi ribuan merchant di Indonesia.",
    highlights: ["Fintech API", "React Native", "Security", "Microservices"],
    benefits: ["Asuransi Keluarga", "Hybrid Working", "Kopi & Makan Siang"],
    sampleRoles: ["IT Software", "Mobile React Native Developer", "Backend Engineer"],
  },
];

const CITY_SUGGESTIONS = [
  "Jakarta Selatan",
  "Jakarta Pusat",
  "Surabaya",
  "Sidoarjo",
  "Yogyakarta",
  "Bandung",
  "Indonesia",
];

export default function CariIndustriPage() {
  const [keyword, setKeyword] = useState("");
  const [location, setLocation] = useState("");
  const [keywordOpen, setKeywordOpen] = useState(false);
  const [locationOpen, setLocationOpen] = useState(false);
  const [selectedSector, setSelectedSector] =
    useState<IndustrySector>("Semua Sektor");
  const [activeCompany, setActiveCompany] =
    useState<CompanyDirectoryItem | null>(null);

  const keywordSuggestions = useMemo(() => {
    const pool = Array.from(
      new Set([
        ...COMPANIES.map((c) => c.name),
        ...COMPANIES.map((c) => c.sector),
        ...COMPANIES.flatMap((c) => c.highlights),
      ])
    );
    const q = keyword.trim().toLowerCase();
    const matched = q
      ? pool.filter((item) => item.toLowerCase().includes(q))
      : pool;
    return matched.slice(0, 6);
  }, [keyword]);

  const locationSuggestions = useMemo(() => {
    const pool = Array.from(
      new Set([...COMPANIES.map((c) => c.location), ...CITY_SUGGESTIONS])
    );
    const q = location.trim().toLowerCase();
    const matched = q
      ? pool.filter((item) => item.toLowerCase().includes(q))
      : pool;
    return matched.slice(0, 6);
  }, [location]);

  const filteredCompanies = useMemo(() => {
    const q = keyword.trim().toLowerCase();
    const loc = location.trim().toLowerCase();

    return COMPANIES.filter((company) => {
      const matchSector =
        selectedSector === "Semua Sektor" || company.sector === selectedSector;
      const matchKeyword =
        !q ||
        company.name.toLowerCase().includes(q) ||
        company.sector.toLowerCase().includes(q) ||
        company.tagline.toLowerCase().includes(q) ||
        company.highlights.some((h) => h.toLowerCase().includes(q));
      const matchLocation =
        !loc ||
        loc === "indonesia" ||
        company.location.toLowerCase().includes(loc);

      return matchSector && matchKeyword && matchLocation;
    });
  }, [keyword, location, selectedSector]);

  const resetFilters = () => {
    setKeyword("");
    setLocation("");
    setSelectedSector("Semua Sektor");
  };

  return (
    <div className="min-h-screen bg-white text-slate-900">
      <Navbar />

      <main className="pb-24">
        {/* Hero Banner Biru */}
        <section className="relative overflow-x-clip bg-gradient-to-r from-blue-700 via-blue-600 to-sky-500 px-4 pt-32 pb-14 sm:px-6 sm:pt-36 lg:px-10">
          <Image
            src="/Blue Tablet Resume Search Icon.png"
            alt=""
            width={280}
            height={210}
            aria-hidden="true"
            className="pointer-events-none absolute top-[58%] right-4 hidden h-auto w-56 -translate-y-1/2 object-contain lg:block xl:right-8 xl:w-[17rem]"
          />

          <div className="relative z-10 mx-auto max-w-5xl text-center">
            <span className="inline-flex items-center rounded-full border border-white/25 bg-white/15 px-3.5 py-1 text-xs font-semibold text-white backdrop-blur-sm">
              Direktori Industri &amp; Mitra Keriva
            </span>
            <h1 className="font-display mt-3 text-2xl font-bold tracking-tight text-white sm:text-4xl">
              Jelajahi Industri &amp; Perusahaan Terbaik
            </h1>
            <p className="mt-2.5 text-sm text-blue-100 sm:text-base">
              Kenali budaya kerja, teknologi yang digunakan, serta lowongan
              aktif dari berbagai sektor industri di Indonesia.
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
              {/* Input Nama Perusahaan / Sektor / Teknologi */}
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
                    htmlFor="industry-keyword"
                    className="block text-[11px] font-semibold text-slate-700"
                  >
                    Perusahaan, sektor, atau teknologi
                  </label>
                  <input
                    id="industry-keyword"
                    type="text"
                    autoComplete="off"
                    value={keyword}
                    onFocus={() => setKeywordOpen(true)}
                    onBlur={() => setKeywordOpen(false)}
                    onChange={(e) => {
                      setKeyword(e.target.value);
                      setKeywordOpen(true);
                    }}
                    placeholder="Contoh: Wowrack, Cloud, Next.js, Fintech"
                    className="w-full bg-transparent text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none"
                  />
                </div>

                {keywordOpen && keywordSuggestions.length > 0 && (
                  <ul
                    role="listbox"
                    aria-label="Saran perusahaan atau sektor"
                    className="absolute top-full left-0 z-40 mt-3 w-full overflow-hidden rounded-2xl border border-slate-200/90 bg-white py-1.5 text-left shadow-[0_18px_40px_rgba(15,23,42,0.14)]"
                  >
                    <li className="px-4 py-1 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                      Saran Industri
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
                          <span className="truncate">{option}</span>
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              <div className="hidden h-9 w-px bg-slate-200 sm:block" />

              {/* Input Kota */}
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
                    htmlFor="industry-location"
                    className="block text-[11px] font-semibold text-slate-700"
                  >
                    Lokasi kantor
                  </label>
                  <input
                    id="industry-location"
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
                    aria-label="Saran kota industri"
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
                          <span className="truncate">{city}</span>
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              <button
                type="submit"
                className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl bg-blue-600 px-7 py-3.5 text-sm font-semibold text-white shadow-md shadow-blue-600/25 transition-all hover:bg-blue-700 sm:rounded-full"
              >
                <span>Cari Industri</span>
              </button>
            </form>

            {/* Filter Pills Sektor */}
            <div className="mt-6 flex flex-wrap items-center justify-center gap-2">
              {SECTORS.map((sector) => {
                const active = selectedSector === sector;
                return (
                  <button
                    key={sector}
                    type="button"
                    onClick={() => setSelectedSector(sector)}
                    className={`cursor-pointer rounded-full px-4 py-1.5 text-xs font-semibold transition-all ${
                      active
                        ? "bg-white text-blue-700 shadow-sm"
                        : "border border-white/30 bg-white/10 text-white hover:bg-white/20"
                    }`}
                  >
                    {sector}
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        {/* Direktori Perusahaan */}
        <section className="mx-auto mt-10 max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <h2 className="font-display text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
                Daftar Perusahaan &amp; Industri
              </h2>
              <span className="rounded-full bg-slate-100 px-3 py-0.5 text-xs font-semibold text-slate-600 tabular-nums">
                {filteredCompanies.length} perusahaan
              </span>
            </div>

            {(keyword || location || selectedSector !== "Semua Sektor") && (
              <button
                type="button"
                onClick={resetFilters}
                className="cursor-pointer text-xs font-semibold text-blue-600 hover:underline"
              >
                Reset filter
              </button>
            )}
          </div>

          {filteredCompanies.length === 0 ? (
            <div className="mt-6 rounded-3xl border border-dashed border-slate-200 bg-slate-50/50 p-12 text-center">
              <p className="font-display text-base font-bold text-slate-900">
                Perusahaan atau industri tidak ditemukan
              </p>
              <p className="mt-1 text-xs text-slate-500 sm:text-sm">
                Coba ubah kata kunci pencarian, lokasi, atau pilihan sektor
                industri.
              </p>
              <button
                type="button"
                onClick={resetFilters}
                className="mt-4 cursor-pointer rounded-full bg-blue-600 px-5 py-2 text-xs font-semibold text-white hover:bg-blue-700"
              >
                Tampilkan Semua Industri
              </button>
            </div>
          ) : (
            <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {filteredCompanies.map((company) => (
                <article
                  key={company.id}
                  className="flex flex-col justify-between rounded-3xl border border-slate-200/80 bg-white p-6 shadow-[0_10px_30px_rgba(15,23,42,0.03)] transition-all hover:-translate-y-0.5 hover:border-blue-200 hover:shadow-[0_16px_36px_rgba(37,99,235,0.08)]"
                >
                  <div>
                    {/* Header Logo + Badge */}
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-slate-200/80 bg-white p-2 shadow-xs">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={company.logo}
                          alt={`Logo ${company.name}`}
                          className="h-full w-full object-contain"
                        />
                      </div>

                      <div className="flex flex-col items-end gap-1.5">
                        <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-bold text-emerald-700">
                          {company.openJobs} Lowongan Aktif
                        </span>
                        {company.verified && (
                          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-blue-600">
                            <svg
                              viewBox="0 0 24 24"
                              fill="currentColor"
                              className="h-3.5 w-3.5"
                              aria-hidden="true"
                            >
                              <path d="M12 2l2.39 2.42 3.36-.46.46 3.36L21 9.71l-1.54 3.03L21 15.77l-2.79 2.39-.46 3.36-3.36-.46L12 23.48l-2.39-2.42-3.36.46-.46-3.36L3 15.77l1.54-3.03L3 9.71l2.79-2.39.46-3.36 3.36.46L12 2zm-1.2 13.4l5-5-1.4-1.4-3.6 3.59-1.6-1.59-1.4 1.4 3 3z" />
                            </svg>
                            Terverifikasi
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="mt-4">
                      <span className="inline-block rounded-md bg-blue-50 px-2 py-0.5 text-[11px] font-semibold text-blue-700">
                        {company.sector}
                      </span>
                      <h3 className="font-display mt-2 text-lg font-bold text-slate-900">
                        {company.name}
                      </h3>
                      <p className="mt-1 text-xs text-slate-500">
                        {company.location} · {company.companySize}
                      </p>
                      <p className="mt-3 line-clamp-2 text-xs leading-relaxed text-slate-600 sm:text-sm">
                        {company.tagline}
                      </p>
                    </div>

                    {/* Tech / Fokus Tags */}
                    <div className="mt-4 flex flex-wrap gap-1.5">
                      {company.highlights.map((tag) => (
                        <span
                          key={tag}
                          className="rounded-full border border-slate-200 bg-slate-50 px-2.5 py-0.5 text-[11px] font-medium text-slate-600"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Action Footer */}
                  <div className="mt-6 flex items-center gap-2.5 border-t border-slate-100 pt-4">
                    <Link
                      href={`/cari-industri/${company.id}`}
                      className="inline-flex flex-1 items-center justify-center rounded-full border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 transition-colors hover:border-blue-300 hover:text-blue-600"
                    >
                      Detail Industri
                    </Link>
                    <Link
                      href={`/cari-lowongan?q=${encodeURIComponent(company.name)}`}
                      className="inline-flex flex-1 items-center justify-center rounded-full bg-slate-900 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-blue-600"
                    >
                      Lihat Lowongan →
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

        {/* Sektor Industri Populer */}
        <section className="mx-auto mt-14 max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 className="font-display text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
                Sektor Industri Populer
              </h2>
              <p className="mt-1 text-xs text-slate-500 sm:text-sm">
                Pilih sektor untuk langsung memfilter perusahaan yang sedang
                membuka rekrutmen.
              </p>
            </div>
          </div>

          <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {SECTOR_SUMMARY.map((item) => {
              const active = selectedSector === item.sector;
              return (
                <button
                  key={item.sector}
                  type="button"
                  onClick={() =>
                    setSelectedSector(active ? "Semua Sektor" : item.sector)
                  }
                  className={`cursor-pointer rounded-2xl border p-5 text-left transition-all ${
                    active
                      ? "border-blue-600 bg-blue-50/60 shadow-[0_10px_28px_rgba(37,99,235,0.08)]"
                      : "border-slate-200/80 bg-white hover:border-blue-300"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded-lg bg-blue-50 px-2.5 py-1 text-[11px] font-bold text-blue-700">
                      {item.companiesCount} Perusahaan
                    </span>
                    <span className="text-[11px] font-semibold text-emerald-600">
                      {item.openJobsCount} Lowongan
                    </span>
                  </div>
                  <h3 className="font-display mt-3.5 text-sm font-bold text-slate-900">
                    {item.sector}
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-slate-500">
                    {item.desc}
                  </p>
                </button>
              );
            })}
          </div>
        </section>
      </main>

      {/* Modal Detail Industri / Perusahaan */}
      {activeCompany && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="company-detail-title"
          onClick={() => setActiveCompany(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-sm"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-3xl border border-slate-200 bg-white p-6 shadow-[0_24px_60px_rgba(15,23,42,0.22)] sm:p-7"
          >
            <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-4">
              <div className="flex items-center gap-3.5">
                <div className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-slate-200 bg-white p-2">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={activeCompany.logo}
                    alt={`Logo ${activeCompany.name}`}
                    className="h-full w-full object-contain"
                  />
                </div>
                <div>
                  <span className="inline-block rounded-md bg-blue-50 px-2 py-0.5 text-[11px] font-semibold text-blue-700">
                    {activeCompany.sector}
                  </span>
                  <h3
                    id="company-detail-title"
                    className="font-display mt-1 text-lg font-bold text-slate-900"
                  >
                    {activeCompany.name}
                  </h3>
                  <p className="text-xs text-slate-500">
                    {activeCompany.location} · {activeCompany.companySize} ·
                    Berdiri {activeCompany.foundedYear}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setActiveCompany(null)}
                aria-label="Tutup detail"
                className="cursor-pointer rounded-full p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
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

            <div className="mt-5 space-y-4">
              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  Tentang Perusahaan
                </h4>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                  {activeCompany.about}
                </p>
              </div>

              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  Benefit &amp; Budaya Kerja
                </h4>
                <div className="mt-2 flex flex-wrap gap-2">
                  {activeCompany.benefits.map((b) => (
                    <span
                      key={b}
                      className="rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700"
                    >
                      ✓ {b}
                    </span>
                  ))}
                </div>
              </div>

              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  Posisi yang Sering Dibuka
                </h4>
                <div className="mt-2 flex flex-wrap gap-2">
                  {activeCompany.sampleRoles.map((role) => (
                    <span
                      key={role}
                      className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700"
                    >
                      {role}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            <div className="mt-6 flex items-center justify-end gap-2.5 border-t border-slate-100 pt-4">
              <button
                type="button"
                onClick={() => setActiveCompany(null)}
                className="cursor-pointer rounded-full border border-slate-200 px-5 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50"
              >
                Tutup
              </button>
              <Link
                href={`/cari-lowongan?q=${encodeURIComponent(activeCompany.name)}`}
                className="rounded-full bg-blue-600 px-5 py-2 text-xs font-semibold text-white shadow-sm shadow-blue-600/20 hover:bg-blue-700"
              >
                Lihat {activeCompany.openJobs} Lowongan Aktif →
              </Link>
            </div>
          </div>
        </div>
      )}

      <Footer />
    </div>
  );
}
