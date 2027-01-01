import Image from "next/image";
import Link from "next/link";

const highlights = [
  {
    title: "AI Job Decomposer",
    description: "Pecah kebutuhan tim otomatis.",
    icon: (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        className="h-7 w-7 text-blue-600"
        stroke="currentColor"
        strokeWidth="1.9"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M3 17l6-6 4 4 8-8" />
        <path d="M17 7h4v4" />
      </svg>
    ),
  },
  {
    title: "Talent & Skill Gap",
    description: "Ranking kandidat & celah skill.",
    icon: (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        className="h-7 w-7 text-blue-600"
        stroke="currentColor"
        strokeWidth="1.9"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <ellipse cx="12" cy="6" rx="7" ry="3" />
        <path d="M5 6v6c0 1.66 3.13 3 7 3s7-1.34 7-3V6" />
        <path d="M5 12v6c0 1.66 3.13 3 7 3s7-1.34 7-3v-6" />
      </svg>
    ),
  },
  {
    title: "AI CV Agent",
    description: "CV otomatis sesuai posisi tujuan.",
    icon: (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        className="h-7 w-7 text-blue-600"
        stroke="currentColor"
        strokeWidth="1.9"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M13 2L4 14h7l-1 8 9-12h-7l1-8z" />
      </svg>
    ),
  },
];

export function HeroSection() {
  return (
    <section className="relative flex min-h-screen items-center overflow-hidden bg-white pt-24 pb-28 sm:pt-32 sm:pb-20">
      <div className="relative z-10 mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-10">
        <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-8">
          {/* Left column: Hero copy, CTAs, and 3 feature highlights */}
          <div className="lg:col-span-7">
            <h1 className="font-display text-4xl leading-[1.15] font-semibold tracking-[-0.03em] text-slate-900 sm:text-5xl lg:text-[3.35rem] lg:leading-[1.12]">
              Temukan Potensi Terbaik, dari Kebutuhan Bisnis hingga Kesiapan{" "}
              <span className="relative inline-block text-blue-600">
                Karier.
                <svg
                  viewBox="0 0 210 22"
                  fill="none"
                  className="pointer-events-none absolute -bottom-2 left-0 w-full text-blue-500 sm:-bottom-2.5"
                  aria-hidden="true"
                >
                  <path
                    d="M3 13.5C38 6.5 89 4.5 112 7.5C128 9.6 86 15.8 75 18.2C66 20.1 124 14.5 207 11.5"
                    stroke="currentColor"
                    strokeWidth="3.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </span>
            </h1>

            <p className="mt-5 max-w-xl text-sm leading-relaxed text-slate-500 sm:mt-7 sm:text-lg">
              Platform rekrutmen berbasis AI yang membantu industri menyusun
              struktur tim secara otomatis dan memandu pencari kerja menutup
              celah skill hingga siap melamar.
            </p>

            {/* Dual CTA pills */}
            <div className="mt-7 flex flex-col gap-3 sm:mt-9 sm:flex-row sm:flex-wrap sm:items-center sm:gap-4">
              <Link
                href="#industri"
                className="group inline-flex w-full items-center justify-center gap-3 overflow-hidden rounded-full bg-blue-600 py-3 pr-6 pl-4 text-sm leading-none font-semibold whitespace-nowrap text-white shadow-lg shadow-blue-600/25 transition-colors duration-300 hover:bg-slate-950 sm:w-auto"
              >
                <span className="relative grid h-[26px] w-[26px] shrink-0 place-items-center overflow-hidden rounded-full bg-white text-blue-600 transition-colors duration-300 group-hover:text-slate-950">
                  <svg
                    viewBox="0 0 14 15"
                    fill="none"
                    width={10}
                    aria-hidden="true"
                    className="transition-transform duration-300 ease-in-out group-hover:translate-x-[150%] group-hover:-translate-y-[150%]"
                  >
                    <path
                      d="M13.376 11.552l-.264-10.44-10.44-.24.024 2.28 6.96-.048L.2 12.56l1.488 1.488 9.432-9.432-.048 6.912 2.304.024z"
                      fill="currentColor"
                    />
                  </svg>
                  <svg
                    viewBox="0 0 14 15"
                    fill="none"
                    width={10}
                    aria-hidden="true"
                    className="absolute -translate-x-[150%] translate-y-[150%] transition-transform duration-300 ease-in-out delay-100 group-hover:translate-x-0 group-hover:translate-y-0"
                  >
                    <path
                      d="M13.376 11.552l-.264-10.44-10.44-.24.024 2.28 6.96-.048L.2 12.56l1.488 1.488 9.432-9.432-.048 6.912 2.304.024z"
                      fill="currentColor"
                    />
                  </svg>
                </span>
                <span>Buat Lowongan AI</span>
              </Link>

              <Link
                href="#pencari-kerja"
                className="inline-flex w-full items-center justify-center gap-2.5 rounded-full border border-slate-200 bg-white/80 px-7 py-3.5 text-sm font-semibold text-slate-800 backdrop-blur-sm transition-all hover:-translate-y-0.5 hover:border-blue-300 hover:text-blue-600 sm:w-auto"
              >
                <span>Cek Skill &amp; Karier</span>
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
                  <polygon points="8 5 19 12 8 19 8 5" />
                </svg>
              </Link>
            </div>

            {/* Bottom 3-column mini highlights */}
            <div className="mt-10 grid grid-cols-1 gap-3 border-t border-slate-100 pt-6 sm:mt-16 sm:flex sm:flex-row sm:items-start sm:justify-between sm:gap-8 sm:pt-8">
              {highlights.map((item) => (
                <div
                  key={item.title}
                  className="flex items-center gap-3.5 rounded-2xl border border-slate-100 bg-slate-50/70 p-3.5 sm:border-0 sm:bg-transparent sm:p-0"
                >
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 sm:h-auto sm:w-auto sm:bg-transparent">
                    {item.icon}
                  </div>
                  <div className="min-w-0">
                    <h2 className="font-display text-sm font-bold text-slate-900">
                      {item.title}
                    </h2>
                    <p className="mt-0.5 text-xs text-slate-500">
                      {item.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Right column: 3 stacked overlapping landscape photo cards with hover effect */}
          <div className="mt-2 flex items-center justify-center lg:col-span-5 lg:mt-0 lg:justify-end">
            <div className="group relative flex h-[250px] w-full max-w-[460px] scale-[0.88] items-center justify-center sm:h-[360px] sm:scale-100">
              {/* Card 3 (Belakang Atas-Kiri) */}
              <div className="absolute z-0 h-[195px] w-[290px] -translate-x-6 -translate-y-9 -rotate-4 overflow-hidden rounded-3xl border-4 border-white bg-slate-100 shadow-[0_18px_40px_rgba(15,23,42,0.12)] transition-all duration-500 ease-out group-hover:-translate-x-10 group-hover:-translate-y-14 group-hover:-rotate-8 hover:!z-30 hover:scale-105 hover:rotate-0 sm:h-[230px] sm:w-[350px]">
                <Image
                  src="/hero_asset/3.webp"
                  alt="Kolaborasi tim dan karier profesional"
                  fill
                  sizes="(max-width: 640px) 290px, 350px"
                  className="object-cover"
                />
              </div>

              {/* Card 2 (Tengah Bawah-Kanan) */}
              <div className="absolute z-10 h-[195px] w-[290px] translate-x-6 translate-y-9 rotate-4 overflow-hidden rounded-3xl border-4 border-white bg-slate-100 shadow-[0_18px_40px_rgba(15,23,42,0.12)] transition-all duration-500 ease-out group-hover:translate-x-10 group-hover:translate-y-14 group-hover:rotate-8 hover:!z-30 hover:scale-105 hover:rotate-0 sm:h-[230px] sm:w-[350px]">
                <Image
                  src="/hero_asset/2.avif"
                  alt="Pengembangan talenta dan skill digital"
                  fill
                  sizes="(max-width: 640px) 290px, 350px"
                  className="object-cover"
                />
              </div>

              {/* Card 1 (Depan Utama) */}
              <div className="relative z-20 h-[210px] w-[310px] rotate-1 overflow-hidden rounded-3xl border-4 border-white bg-slate-100 shadow-[0_22px_50px_rgba(37,99,235,0.18)] transition-all duration-500 ease-out group-hover:-translate-y-1 group-hover:scale-[1.03] group-hover:rotate-0 hover:!z-30 hover:scale-105 sm:h-[245px] sm:w-[375px]">
                <Image
                  src="/hero_asset/1.jpg"
                  alt="Talenta profesional di lingkungan kerja modern"
                  fill
                  priority
                  sizes="(max-width: 640px) 310px, 375px"
                  className="object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
