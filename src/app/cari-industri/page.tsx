"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { Footer } from "@/components/Footer";
import { Navbar } from "@/components/Navbar";
import {
  ALL_SECTORS,
  type IndustryCompanyListItem,
  type IndustrySectorSummary,
} from "@/lib/industryDirectory";

const DIRECTORY_URL = "/api/industries";

export default function CariIndustriPage() {
  const [companies, setCompanies] = useState<IndustryCompanyListItem[]>([]);
  const [sectors, setSectors] = useState<IndustrySectorSummary[]>([]);
  const [status, setStatus] = useState<"loading" | "ready" | "error">(
    "loading"
  );
  const [keyword, setKeyword] = useState("");
  const [location, setLocation] = useState("");
  const [keywordOpen, setKeywordOpen] = useState(false);
  const [locationOpen, setLocationOpen] = useState(false);
  const [selectedSector, setSelectedSector] = useState(ALL_SECTORS);

  useEffect(() => {
    let cancelled = false;

    fetch(DIRECTORY_URL)
      .then((response) => {
        if (!response.ok) throw new Error("Gagal memuat data industri.");
        return response.json();
      })
      .then(
        (data: {
          companies?: IndustryCompanyListItem[];
          sectors?: IndustrySectorSummary[];
        }) => {
          if (cancelled) return;
          setCompanies(Array.isArray(data.companies) ? data.companies : []);
          setSectors(Array.isArray(data.sectors) ? data.sectors : []);
          setStatus("ready");
        }
      )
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
        ...companies.map((c) => c.name),
        ...companies
          .map((c) => c.industry)
          .filter((value): value is string => Boolean(value)),
        ...companies.flatMap((c) => c.highlights),
      ])
    );
    const q = keyword.trim().toLowerCase();
    const matched = q
      ? pool.filter((item) => item.toLowerCase().includes(q))
      : pool;
    return matched.slice(0, 6);
  }, [companies, keyword]);

  const locationSuggestions = useMemo(() => {
    const pool = Array.from(
      new Set(
        companies
          .map((c) => c.location)
          .filter((value): value is string => Boolean(value))
      )
    );
    const q = location.trim().toLowerCase();
    const matched = q
      ? pool.filter((item) => item.toLowerCase().includes(q))
      : pool;
    return matched.slice(0, 6);
  }, [companies, location]);

  const filteredCompanies = useMemo(() => {
    const q = keyword.trim().toLowerCase();
    const loc = location.trim().toLowerCase();

    return companies.filter((company) => {
      const industry = company.industry ?? "";
      const matchSector =
        selectedSector === ALL_SECTORS || industry === selectedSector;
      const matchKeyword =
        !q ||
        company.name.toLowerCase().includes(q) ||
        industry.toLowerCase().includes(q) ||
        (company.tagline ?? "").toLowerCase().includes(q) ||
        company.highlights.some((tag) => tag.toLowerCase().includes(q));
      const matchLocation =
        !loc ||
        loc === "indonesia" ||
        (company.location ?? "").toLowerCase().includes(loc);

      return matchSector && matchKeyword && matchLocation;
    });
  }, [companies, keyword, location, selectedSector]);

  const resetFilters = () => {
    setKeyword("");
    setLocation("");
    setSelectedSector(ALL_SECTORS);
  };

  const sectorOptions = [ALL_SECTORS, ...sectors.map((item) => item.sector)];
  const popularSectors = sectors.slice(0, 8);
  const hasActiveFilter =
    Boolean(keyword) || Boolean(location) || selectedSector !== ALL_SECTORS;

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
                    placeholder="Contoh: Nama perusahaan, industri, atau teknologi"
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
              {sectorOptions.map((sector) => {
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
                {status === "ready"
                  ? `${filteredCompanies.length} perusahaan`
                  : "…"}
              </span>
            </div>

            {hasActiveFilter && (
              <button
                type="button"
                onClick={resetFilters}
                className="cursor-pointer text-xs font-semibold text-blue-600 hover:underline"
              >
                Reset filter
              </button>
            )}
          </div>

          {status === "loading" ? (
            <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {[0, 1, 2].map((item) => (
                <div
                  key={item}
                  className="h-72 animate-pulse rounded-3xl border border-slate-200/80 bg-slate-50"
                />
              ))}
            </div>
          ) : status === "error" ? (
            <div className="mt-6 rounded-3xl border border-dashed border-red-200 bg-red-50/50 p-12 text-center">
              <p className="font-display text-base font-bold text-slate-900">
                Gagal memuat data perusahaan
              </p>
              <p className="mt-1 text-xs text-slate-500 sm:text-sm">
                Terjadi kendala saat mengambil data dari server. Silakan muat
                ulang halaman.
              </p>
            </div>
          ) : filteredCompanies.length === 0 ? (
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
                        {company.logoUrl ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={company.logoUrl}
                            alt={`Logo ${company.name}`}
                            className="h-full w-full object-contain"
                          />
                        ) : (
                          <svg
                            viewBox="0 0 24 24"
                            fill="none"
                            className="h-7 w-7 text-slate-400"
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
                        {company.industry ?? "Industri Umum"}
                      </span>
                      <h3 className="font-display mt-2 text-lg font-bold text-slate-900">
                        {company.name}
                      </h3>
                      <p className="mt-1 text-xs text-slate-500">
                        {company.location ?? "Indonesia"} ·{" "}
                        {company.companySize ?? "Ukuran tidak disebutkan"}
                      </p>
                      <p className="mt-3 line-clamp-2 text-xs leading-relaxed text-slate-600 sm:text-sm">
                        {company.tagline ?? "Belum ada deskripsi perusahaan."}
                      </p>
                    </div>

                    {/* Tech / Fokus Tags */}
                    {company.highlights.length > 0 && (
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
                    )}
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
        {popularSectors.length > 0 && (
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
              {popularSectors.map((item) => {
                const active = selectedSector === item.sector;
                return (
                  <button
                    key={item.sector}
                    type="button"
                    onClick={() =>
                      setSelectedSector(active ? ALL_SECTORS : item.sector)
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
                      Klik untuk memfilter perusahaan pada sektor ini.
                    </p>
                  </button>
                );
              })}
            </div>
          </section>
        )}
      </main>

      <Footer />
    </div>
  );
}
