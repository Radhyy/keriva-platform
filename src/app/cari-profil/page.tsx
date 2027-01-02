"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { Footer } from "@/components/Footer";
import { KerivaLoader } from "@/components/KerivaLoader";
import { Navbar } from "@/components/Navbar";
import type { PublicProfileDetail } from "@/lib/publicProfiles";

const MAX_POPULAR = 6;

const HERO_TILES = [
  { src: null, faded: true },
  { src: "https://randomuser.me/api/portraits/men/32.jpg", faded: false },
  { src: "https://randomuser.me/api/portraits/men/75.jpg", faded: true },
  { src: "https://randomuser.me/api/portraits/women/44.jpg", faded: false },
  { src: "https://randomuser.me/api/portraits/men/22.jpg", faded: true },
  { src: "https://randomuser.me/api/portraits/men/46.jpg", faded: false },
  { src: "https://randomuser.me/api/portraits/women/26.jpg", faded: true },
  { src: null, faded: true },
  { src: "https://randomuser.me/api/portraits/women/68.jpg", faded: false },
  { src: "https://randomuser.me/api/portraits/women/12.jpg", faded: true },
  { src: "https://randomuser.me/api/portraits/women/65.jpg", faded: false },
];

const LOCATIONS = [
  "Indonesia",
  "Jakarta",
  "Surabaya",
  "Sidoarjo",
  "Bandung",
  "Yogyakarta",
];

function AvatarImage({ src, alt }: { src?: string; alt: string }) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div className="flex h-full w-full items-center justify-center bg-blue-100 font-display text-sm font-bold text-blue-700">
        {alt
          .split(/\s+/)
          .slice(0, 2)
          .map((w) => w[0]?.toUpperCase() ?? "")
          .join("")}
      </div>
    );
  }

  return (
    <Image
      src={src}
      alt={alt}
      fill
      unoptimized
      onError={() => setFailed(true)}
      className="object-cover"
    />
  );
}

/** Filter profil publik berdasarkan kata kunci & lokasi (dipakai untuk tampilan & pencatatan). */
function filterProfiles(
  profiles: PublicProfileDetail[],
  rawQuery: string,
  locationFilter: string
): PublicProfileDetail[] {
  const q = rawQuery.trim().toLowerCase();
  return profiles.filter((p) => {
    const matchLoc =
      locationFilter === "Indonesia" ||
      p.location.toLowerCase().includes(locationFilter.toLowerCase());
    const matchQuery =
      !q ||
      p.name.toLowerCase().includes(q) ||
      p.headline.toLowerCase().includes(q) ||
      p.skills.some((s) => s.toLowerCase().includes(q));
    return matchLoc && matchQuery;
  });
}

export default function CariProfilPage() {
  const [profiles, setProfiles] = useState<PublicProfileDetail[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [locationFilter, setLocationFilter] = useState("Indonesia");
  const [submittedQuery, setSubmittedQuery] = useState("");
  const [submittedLocation, setSubmittedLocation] = useState("Indonesia");
  const [hasSearched, setHasSearched] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Muat profil publik asli dari database (sudah terurut dari paling lengkap).
  useEffect(() => {
    let active = true;
    fetch("/api/public-profiles", { cache: "no-store" })
      .then((res) => res.json())
      .then((data: { profiles?: PublicProfileDetail[] }) => {
        if (active) setProfiles(data.profiles ?? []);
      })
      .catch(() => {
        if (active) setProfiles([]);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleCopyEmail = async (person: PublicProfileDetail) => {
    try {
      await navigator.clipboard.writeText(person.email);
    } catch {
      // Abaikan jika clipboard API diblokir.
    }
    setCopiedId(person.id);
    setTimeout(() => {
      setCopiedId((prev) => (prev === person.id ? null : prev));
    }, 1800);
  };

  const results = useMemo(() => {
    const filtered = filterProfiles(profiles, submittedQuery, submittedLocation);
    // Tampilan awal hanya 6 teratas; sisanya muncul lewat pencarian.
    return hasSearched ? filtered : filtered.slice(0, MAX_POPULAR);
  }, [profiles, submittedQuery, submittedLocation, hasSearched]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmittedQuery(query);
    setSubmittedLocation(locationFilter);
    setHasSearched(true);

    // Catat penampilan profil yang muncul di hasil pencarian (searchAppearances +1).
    const matched = filterProfiles(profiles, query, locationFilter);
    if (matched.length > 0) {
      void fetch("/api/public-profiles/impressions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ profileIds: matched.map((p) => p.id) }),
      }).catch(() => {
        // Abaikan bila pencatatan gagal; tidak mengganggu hasil pencarian.
      });
    }
  };

  return (
    <div className="min-h-screen bg-white text-slate-900">
      <Navbar />

      {/* Hero Section dengan Palet Biru Cerah Keriva & Grid Foto Bleed ke Kanan */}
      <section className="relative overflow-hidden bg-gradient-to-r from-blue-700 via-blue-600 to-sky-500 pt-28 pb-16 text-white sm:pt-36 sm:pb-24">
        {/* Aksen cahaya halus di latar */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -left-24 -top-24 h-80 w-80 rounded-full bg-white/10 blur-3xl"
        />

        {/* Grid Foto Profil Publik di Sisi Kanan */}
        <div
          aria-hidden="true"
          className="pointer-events-none hidden lg:block lg:absolute lg:-right-12 lg:top-[54%] lg:w-[430px] lg:-translate-y-1/2 xl:-right-8 xl:w-[500px]"
        >
          <div className="grid grid-cols-4 gap-3.5">
            {HERO_TILES.map((tile, idx) =>
              tile.src ? (
                <div
                  key={idx}
                  className={`relative aspect-square overflow-hidden rounded-2xl border border-white/25 bg-blue-700/30 shadow-lg ${
                    tile.faded
                      ? "opacity-40 blur-[1px]"
                      : "ring-2 ring-white/40 shadow-blue-950/20"
                  }`}
                >
                  <AvatarImage src={tile.src} alt={`Talenta ${idx + 1}`} />
                </div>
              ) : (
                <div
                  key={idx}
                  className="aspect-square rounded-2xl bg-transparent"
                />
              )
            )}
          </div>
        </div>

        <div className="relative z-10 mx-auto max-w-6xl px-6">
          {/* Kolom Kiri: Heading + Search Bar */}
          <div className="max-w-xl xl:max-w-2xl">
            <h1 className="font-display text-3xl font-bold leading-tight tracking-tight sm:text-4xl lg:text-[2.75rem]">
              Temukan orang yang tepat
              <br />
              di Keriva
            </h1>
            <p className="mt-3 text-sm text-blue-50/95 sm:text-base">
              Cari orang yang membagikan profilnya secara publik
            </p>

            <form
              onSubmit={handleSearch}
              className="mt-7 flex flex-col gap-2.5 sm:flex-row sm:items-center"
            >
              <div className="flex flex-1 items-center gap-2.5 rounded-xl bg-white px-4 py-3 text-slate-900 shadow-lg shadow-blue-900/15">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  className="h-4 w-4 shrink-0 text-slate-400"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <circle cx="11" cy="11" r="8" />
                  <path d="m21 21-4.3-4.3" />
                </svg>
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Cari nama, posisi, atau keahlian..."
                  className="w-full bg-transparent text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none"
                />
              </div>

              <div className="flex items-center gap-2 rounded-xl bg-white px-3.5 py-3 text-slate-900 shadow-lg shadow-blue-900/15 sm:w-44">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  className="h-4 w-4 shrink-0 text-slate-500"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
                  <circle cx="12" cy="10" r="3" />
                </svg>
                <select
                  value={locationFilter}
                  onChange={(e) => setLocationFilter(e.target.value)}
                  aria-label="Filter lokasi"
                  className="w-full cursor-pointer bg-transparent text-sm font-medium text-slate-800 focus:outline-none"
                >
                  {LOCATIONS.map((loc) => (
                    <option key={loc} value={loc}>
                      {loc}
                    </option>
                  ))}
                </select>
              </div>

              <button
                type="submit"
                className="cursor-pointer rounded-xl bg-slate-900 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-blue-950/20 transition-all hover:bg-slate-800 active:scale-95"
              >
                Cari
              </button>
            </form>
          </div>
        </div>
      </section>

      {/* Profil Publik Populer (data asli) / Hasil Pencarian */}
      <section className="border-b border-slate-100 bg-slate-50/50 py-12">
        <div className="mx-auto max-w-6xl px-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-xl font-bold text-slate-900">
                {hasSearched
                  ? `Hasil Pencarian (${results.length} Profil)`
                  : "Profil Publik Populer"}
              </h2>
              <p className="mt-0.5 text-xs text-slate-500 sm:text-sm">
                {hasSearched
                  ? "Menampilkan seluruh profil publik yang cocok dengan pencarianmu."
                  : "Profil dengan kelengkapan tertinggi. Gunakan pencarian untuk melihat lebih banyak kandidat."}
              </p>
            </div>
            {hasSearched && (
              <button
                type="button"
                onClick={() => {
                  setQuery("");
                  setLocationFilter("Indonesia");
                  setSubmittedQuery("");
                  setSubmittedLocation("Indonesia");
                  setHasSearched(false);
                }}
                className="cursor-pointer rounded-full border border-slate-200 bg-white px-4 py-1.5 text-xs font-semibold text-slate-600 hover:border-blue-300 hover:text-blue-600"
              >
                Reset Pencarian
              </button>
            )}
          </div>

          {loading ? (
            <div className="mt-6 rounded-3xl border border-slate-200/90 bg-white p-10">
              <KerivaLoader label="Memuat profil publik..." />
            </div>
          ) : results.length === 0 ? (
            <div className="mt-6 rounded-3xl border border-slate-200 bg-white p-10 text-center">
              <p className="font-display text-base font-bold text-slate-900">
                Profil tidak ditemukan
              </p>
              <p className="mt-1 text-xs text-slate-500 sm:text-sm">
                {hasSearched
                  ? "Coba kata kunci nama, keahlian, atau lokasi lain."
                  : "Belum ada talenta yang membuka profil publiknya."}
              </p>
            </div>
          ) : (
            <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {results.map((person) => (
                <article
                  key={person.id}
                  className={`flex flex-col rounded-[1.75rem] transition-all hover:-translate-y-0.5 ${
                    person.highlight
                      ? "bg-gradient-to-r from-blue-600 to-sky-500 p-[2px] shadow-[0_12px_30px_rgba(37,99,235,0.14)]"
                      : ""
                  }`}
                >
                  <div className="flex flex-1 flex-col justify-between rounded-[1.65rem] border border-slate-200/90 bg-white p-5 shadow-[0_6px_24px_rgba(15,23,42,0.03)]">
                    <div>
                      {/* Top Status & Location Row */}
                      <div className="flex items-center justify-between gap-2 text-[11px] font-medium text-slate-500">
                        <span className="inline-flex items-center gap-1.5">
                          <span
                            className={`h-2 w-2 rounded-full ${
                              person.availability === "Available for work"
                                ? "bg-blue-600"
                                : "bg-sky-400"
                            }`}
                          />
                          <span>{person.availability}</span>
                        </span>
                        <span className="inline-flex items-center gap-1 text-slate-400">
                          <svg
                            viewBox="0 0 24 24"
                            fill="none"
                            className="h-3 w-3"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            aria-hidden="true"
                          >
                            <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
                            <circle cx="12" cy="10" r="3" />
                          </svg>
                          <span>{person.location}</span>
                        </span>
                      </div>

                      {/* Avatar + Nama + Headline */}
                      <div className="mt-4 flex items-center gap-3.5">
                        <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-full border-2 border-blue-100 bg-blue-50">
                          <AvatarImage src={person.avatarUrl} alt={person.name} />
                        </div>
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5">
                            <h3 className="truncate font-display text-base font-bold text-slate-900">
                              {person.name}
                            </h3>
                            {person.verified && (
                              <span
                                title="Profil Terverifikasi"
                                className="inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-blue-600 text-white"
                              >
                                <svg
                                  viewBox="0 0 24 24"
                                  fill="none"
                                  className="h-2.5 w-2.5"
                                  stroke="currentColor"
                                  strokeWidth="3"
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  aria-hidden="true"
                                >
                                  <polyline points="20 6 9 17 4 12" />
                                </svg>
                              </span>
                            )}
                          </div>
                          <p className="mt-0.5 truncate text-xs font-medium text-slate-500">
                            {person.headline}
                            {person.experience ? ` · ${person.experience}` : ""}
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* 2 Action Buttons ala Referensi (View Profile & Copy Email) */}
                    <div className="mt-5 grid grid-cols-2 gap-2.5">
                      <Link
                        href={`/cari-profil/${person.id}`}
                        className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-slate-900 px-3 py-2.5 text-xs font-semibold text-white transition-all hover:bg-blue-600 active:scale-[0.98]"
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
                          <path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z" />
                          <circle cx="12" cy="12" r="3" />
                        </svg>
                        <span>View Profile</span>
                      </Link>

                      <button
                        type="button"
                        onClick={() => void handleCopyEmail(person)}
                        className={`inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-xl border px-3 py-2.5 text-xs font-semibold transition-all active:scale-[0.98] ${
                          copiedId === person.id
                            ? "border-blue-300 bg-blue-50 text-blue-700"
                            : "border-slate-200 bg-slate-50 text-slate-700 hover:border-slate-300 hover:bg-slate-100"
                        }`}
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
                          <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
                          <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
                        </svg>
                        <span>
                          {copiedId === person.id ? "Copied!" : "Copy Email"}
                        </span>
                      </button>
                    </div>
                  </div>

                  {/* Highlight Lip di Bawah (hanya untuk profil tertentu, warna biru Keriva) */}
                  {person.highlight && (
                    <div className="flex items-center justify-center gap-1.5 px-4 py-2 text-xs font-semibold text-white">
                      <svg
                        viewBox="0 0 24 24"
                        fill="none"
                        className="h-3.5 w-3.5 shrink-0"
                        stroke="currentColor"
                        strokeWidth="2.2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden="true"
                      >
                        <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
                      </svg>
                      <span>{person.highlight}</span>
                    </div>
                  )}
                </article>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Section Bawah: Pastikan profilmu mendukung pencarian kerjamu (ala SS ke-2) */}
      <section className="py-16 sm:py-20">
        <div className="mx-auto grid max-w-6xl items-center gap-12 px-6 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <h2 className="font-display text-2xl font-bold leading-snug tracking-tight text-slate-900 sm:text-3xl">
              Pastikan profilmu mendukung pencarian kerjamu
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base">
              Memperbarui profil secara rutin membuatmu muncul di lebih banyak
              pencarian dan mendapat rekomendasi, koneksi, serta peluang yang
              tepat.
            </p>
            <div className="mt-6">
              <Link
                href="/profil"
                className="inline-flex items-center rounded-xl bg-blue-700 px-6 py-3 text-sm font-semibold text-white shadow-sm shadow-blue-700/20 transition-all hover:bg-blue-800 active:scale-95"
              >
                Update profil
              </Link>
            </div>
          </div>

          {/* Ilustrasi Profil pakai AssetDummyProfile.png */}
          <div className="lg:col-span-6 flex justify-center">
            <Image
              src="/AssetDummyProfile.png"
              alt="Pratinjau profil publik Keriva"
              width={640}
              height={480}
              unoptimized
              className="h-auto w-full max-w-lg rounded-3xl object-contain"
            />
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
