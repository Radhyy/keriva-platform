"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";

type StepItem = {
  number: string;
  title: string;
  description: string;
  cardTransform: string;
};

const STEPS: StepItem[] = [
  {
    number: "01",
    title: "Mulai Cari Kerja",
    description:
      "Langkah awal fresh graduate maupun profesional untuk menemukan peluang karier yang paling sesuai dengan minat dan potensi.",
    cardTransform: "lg:-rotate-2 lg:-translate-y-2",
  },
  {
    number: "02",
    title: "Siapkan CV & Lamaran",
    description:
      "Susun CV, portofolio, dan strategi melamar yang lebih terarah dengan analisis skill gap serta penyesuaian posisi otomatis.",
    cardTransform: "lg:rotate-2 lg:translate-y-3",
  },
  {
    number: "03",
    title: "Hadapi Wawancara",
    description:
      "Persiapan matang hingga hari-H wawancara dengan memahami kualifikasi utama dan ekspektasi peran yang dibutuhkan industri.",
    cardTransform: "lg:-rotate-1 lg:-translate-y-1",
  },
  {
    number: "04",
    title: "Sukses di Tempat Kerja",
    description:
      "Tampil produktif sejak hari pertama, adaptif menghadapi tantangan tim, dan terus naik level dalam perjalanan kariermu.",
    cardTransform: "lg:rotate-2 lg:translate-y-2",
  },
];

export function CareerStepsSection() {
  const [authUser, setAuthUser] = useState<{ role?: string } | null>(null);

  useEffect(() => {
    let active = true;
    fetch("/api/auth/me", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { user?: { role?: string } | null } | null) => {
        if (active) setAuthUser(data?.user ?? null);
      })
      .catch(() => {
        if (active) setAuthUser(null);
      });
    return () => {
      active = false;
    };
  }, []);

  const profileHref =
    authUser?.role === "COMPANY" ? "/perusahaan/profil" : "/profil";
  const ctaHref = authUser ? profileHref : "/login";
  const ctaLabel = authUser ? "Ke Profile" : "Login / Register";

  return (
    <section
      id="fitur"
      className="relative overflow-hidden bg-slate-50/60 py-20 sm:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-10">
        <div className="mx-auto max-w-2xl text-center">
          <span className="inline-flex items-center rounded-full border border-blue-100 bg-blue-50/80 px-3.5 py-1 text-xs font-semibold text-blue-600">
            Alur Perjalanan Karier
          </span>
          <h2 className="font-display mt-4 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
            Empat Langkah Menuju Karier Impian
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-slate-500 sm:text-base">
            Panduan terstruktur dari tahap pencarian kerja hingga berkembang di
            lingkungan profesional.
          </p>
        </div>

        {/* 4 Cards dengan rotasi halus & penghubung SVG biru */}
        <div className="mt-12 grid grid-cols-1 gap-3 sm:mt-16 sm:grid-cols-2 sm:gap-6 lg:grid-cols-4 lg:gap-7">
          {STEPS.map((step, index) => (
            <div key={step.number} className="relative">
              <article
                className={`relative z-10 flex h-full min-h-[260px] flex-col justify-between rounded-3xl border border-slate-100 bg-white p-7 shadow-[0_14px_40px_rgba(37,99,235,0.06)] transition-transform duration-300 hover:rotate-0 hover:-translate-y-1 ${step.cardTransform}`}
              >
                <span className="font-display text-4xl font-semibold tracking-tight text-slate-900">
                  {step.number}
                </span>

                <div className="mt-12">
                  <h3 className="font-display text-xl font-bold tracking-tight text-slate-900">
                    {step.title}
                  </h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-slate-500">
                    {step.description}
                  </p>
                </div>
              </article>

              {/* SVG Connector Vertikal (Mobile 1-kolom: atas ke bawah) */}
              {index < STEPS.length - 1 && (
                <div
                  aria-hidden="true"
                  className="flex justify-center pt-2 sm:hidden"
                >
                  <svg
                    viewBox="0 0 36 44"
                    fill="none"
                    className="h-10 w-9 text-blue-600"
                  >
                    <circle cx="18" cy="5" r="3.5" fill="currentColor" />
                    <path
                      d={
                        index % 2 === 0
                          ? "M18 8 C 24 18, 12 26, 18 36"
                          : "M18 8 C 12 18, 24 26, 18 36"
                      }
                      stroke="currentColor"
                      strokeWidth="2.4"
                      strokeLinecap="round"
                    />
                    <path
                      d="M12.5 31.5L18 37.5L23.5 31.5"
                      stroke="currentColor"
                      strokeWidth="2.4"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </div>
              )}

              {/* SVG Connector 01 -> 02 (atas) */}
              {index === 0 && (
                <svg
                  viewBox="0 0 110 44"
                  fill="none"
                  aria-hidden="true"
                  className="pointer-events-none absolute top-14 -right-14 z-20 hidden h-11 w-28 lg:block"
                >
                  <path
                    d="M8 32 C 38 30, 62 12, 102 12"
                    stroke="#2563EB"
                    strokeWidth="2.4"
                    strokeLinecap="round"
                  />
                  <circle cx="8" cy="32" r="4.5" fill="#2563EB" />
                  <circle cx="102" cy="12" r="4.5" fill="#2563EB" />
                </svg>
              )}

              {/* SVG Connector 02 -> 03 (lengkung bawah) */}
              {index === 1 && (
                <svg
                  viewBox="0 0 110 64"
                  fill="none"
                  aria-hidden="true"
                  className="pointer-events-none absolute -right-14 -bottom-7 z-20 hidden h-16 w-28 lg:block"
                >
                  <path
                    d="M10 12 C 26 56, 78 58, 100 18"
                    stroke="#2563EB"
                    strokeWidth="2.4"
                    strokeLinecap="round"
                  />
                  <circle cx="10" cy="12" r="4.5" fill="#2563EB" />
                  <circle cx="100" cy="18" r="4.5" fill="#2563EB" />
                </svg>
              )}

              {/* SVG Connector 03 -> 04 (atas) */}
              {index === 2 && (
                <svg
                  viewBox="0 0 110 44"
                  fill="none"
                  aria-hidden="true"
                  className="pointer-events-none absolute top-14 -right-14 z-20 hidden h-11 w-28 lg:block"
                >
                  <path
                    d="M8 28 C 40 30, 66 12, 102 14"
                    stroke="#2563EB"
                    strokeWidth="2.4"
                    strokeLinecap="round"
                  />
                  <circle cx="8" cy="28" r="4.5" fill="#2563EB" />
                  <circle cx="102" cy="14" r="4.5" fill="#2563EB" />
                </svg>
              )}
            </div>
          ))}
        </div>

        {/* Tips Card */}
        <div className="mt-10 flex flex-col items-stretch justify-between gap-5 rounded-3xl border border-blue-100 bg-white p-5 shadow-[0_10px_30px_rgba(37,99,235,0.06)] sm:mt-14 sm:flex-row sm:items-center sm:px-8 sm:py-6">
          <div className="flex flex-col items-center gap-3.5 text-center sm:flex-row sm:items-center sm:gap-4 sm:text-left">
            <Image
              src="/AssetLogoProfile.png"
              alt="Tips Profil Keriva"
              width={64}
              height={64}
              className="h-14 w-14 shrink-0 object-contain"
            />
            <div>
              <span className="inline-block text-xs font-bold tracking-wide uppercase text-blue-600">
                Tips Keriva AI
              </span>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-600 sm:mt-1 sm:text-[15px]">
                Semakin lengkap profil, portofolio proyek, dan pengalaman yang
                kamu cantumkan, semakin akurat AI kami memetakan kompetensimu
                dan semakin mudah kamu direkomendasikan langsung ke industri
                yang tepat.
              </p>
            </div>
          </div>

          <Link
            href={ctaHref}
            className="inline-flex w-full shrink-0 items-center justify-center gap-2 rounded-full bg-blue-600 px-5 py-3 text-xs font-semibold text-white shadow-sm shadow-blue-600/20 transition-all hover:bg-blue-700 sm:w-auto sm:py-2.5"
          >
            <span>{ctaLabel}</span>
            <svg
              viewBox="0 0 24 24"
              fill="none"
              className="h-3.5 w-3.5"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M5 12h14" />
              <path d="M13 6l6 6-6 6" />
            </svg>
          </Link>
        </div>
      </div>
    </section>
  );
}
