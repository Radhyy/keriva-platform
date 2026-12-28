"use client";

import { useRef } from "react";

type CareerCard = {
  id: string;
  role: string;
  salary: string;
  experience: string;
};

const CAREER_CARDS: CareerCard[] = [
  {
    id: "1",
    role: "Frontend Developer",
    salary: "Rp 8 – 12 Juta",
    experience: "1–3 tahun pengalaman",
  },
  {
    id: "2",
    role: "Backend Engineer",
    salary: "Rp 10 – 15 Juta",
    experience: "2+ tahun pengalaman",
  },
  {
    id: "3",
    role: "UI/UX Designer",
    salary: "Rp 7 – 10 Juta",
    experience: "Tanpa pengalaman",
  },
  {
    id: "4",
    role: "DevOps Engineer",
    salary: "Rp 12 – 18 Juta",
    experience: "2+ tahun pengalaman",
  },
  {
    id: "5",
    role: "Database Engineer",
    salary: "Rp 9 – 14 Juta",
    experience: "1–3 tahun pengalaman",
  },
  {
    id: "6",
    role: "AI Product Analyst",
    salary: "Rp 9 – 13 Juta",
    experience: "1+ tahun pengalaman",
  },
];

export function CareerHighlightSection() {
  const trackRef = useRef<HTMLDivElement>(null);

  const scrollTrack = (direction: "left" | "right") => {
    if (!trackRef.current) return;
    const offset = direction === "left" ? -310 : 310;
    trackRef.current.scrollBy({ left: offset, behavior: "smooth" });
  };

  return (
    <section
      id="industri"
      className="relative overflow-hidden bg-white py-20 sm:py-24"
    >
      {/* Panel biru mentok kanan dengan corner radius hanya di sisi kiri */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-16 right-0 bottom-16 hidden w-[45%] overflow-hidden rounded-l-[2.5rem] bg-gradient-to-br from-blue-600 via-blue-500 to-sky-400 lg:block"
      >
        <div className="absolute -top-24 -right-24 h-72 w-72 rounded-full bg-white/15 blur-2xl" />
        <div className="absolute -bottom-28 left-10 h-64 w-64 rounded-full bg-sky-200/20 blur-2xl" />
      </div>

      <div className="relative z-10 py-4 lg:py-8">
        {/* Header baris atas: Kiri judul & deskripsi, Kanan tombol geser */}
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-10">
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-start">
            <div className="max-w-md">
              <h2 className="font-display text-4xl font-semibold tracking-tight text-slate-900 sm:text-[2.75rem]">
                Karier
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-slate-500 sm:text-base">
                Kami menghubungkan talenta potensial dengan jaringan industri
                mitra melalui pemetaan peran dan kecocokan skill berbasis AI.
              </p>
            </div>

            {/* Tombol geser kiri & kanan */}
            <div className="flex items-center gap-3 self-start lg:mt-4 lg:mr-8">
              <button
                type="button"
                onClick={() => scrollTrack("left")}
                aria-label="Geser kartu karier ke kiri"
                className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-slate-200 bg-white text-slate-800 shadow-sm transition-all hover:scale-105 hover:border-blue-200 hover:text-blue-600"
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
                  <path d="M19 12H5" />
                  <path d="M11 18l-6-6 6-6" />
                </svg>
              </button>

              <button
                type="button"
                onClick={() => scrollTrack("right")}
                aria-label="Geser kartu karier ke kanan"
                className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-full bg-slate-900 text-white shadow-md transition-all hover:scale-105 hover:bg-blue-700"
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
                  <path d="M5 12h14" />
                  <path d="M13 6l6 6-6 6" />
                </svg>
              </button>
            </div>
          </div>
        </div>

        {/* Baris Kartu Karier Horizontal (start sejajar judul, scroll full kiri sampai pojok kanan) */}
        <div
          ref={trackRef}
          style={{
            paddingLeft: "max(1.5rem, calc(50vw - 40rem + 2.5rem))",
          }}
          className="mt-10 flex gap-5 overflow-x-auto pr-6 pb-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {CAREER_CARDS.map((card) => (
            <article
              key={card.id}
              className="flex min-w-[260px] flex-1 flex-col justify-between rounded-3xl border border-slate-100/90 bg-white/90 p-6 backdrop-blur-md transition-all hover:-translate-y-1 hover:border-blue-200 sm:min-w-[275px]"
            >
              <div>
                <h3 className="font-display text-lg font-semibold leading-snug text-slate-900">
                  {card.role}
                </h3>
                <p className="mt-2 text-xs font-medium text-slate-500">
                  {card.salary}
                </p>

                <span className="mt-4 inline-block rounded-full bg-blue-50 px-3 py-1 text-[11px] font-medium text-blue-700">
                  {card.experience}
                </span>
              </div>

              <a
                href="#pencari-kerja"
                className="mt-8 inline-flex w-full items-center justify-between rounded-full border border-slate-200 bg-white px-5 py-2.5 text-xs font-semibold text-slate-800 transition-colors hover:border-blue-300 hover:text-blue-600"
              >
                <span>Lamar</span>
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
                  <path d="M5 12h14" />
                  <path d="M13 6l6 6-6 6" />
                </svg>
              </a>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
