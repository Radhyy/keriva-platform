import Image from "next/image";
import Link from "next/link";
import { Footer } from "@/components/Footer";
import { Navbar } from "@/components/Navbar";

export default function TentangPage() {
  return (
    <div className="min-h-screen bg-white text-slate-900">
      <Navbar />

      {/* Hero Section About Page (Palet Biru–Putih Keriva) */}
      <main className="mx-auto max-w-6xl px-6 pt-32 pb-20 sm:pt-40 sm:pb-28">
        <div className="grid items-center gap-12 lg:grid-cols-12">
          {/* Kolom Kiri: Headline, Deskripsi, CTA, Statistik */}
          <div className="lg:col-span-6">
            <h1 className="font-display text-4xl font-bold leading-[1.12] tracking-tight text-slate-900 sm:text-5xl lg:text-[3.35rem]">
              Cara baru temukan
              <br />
              potensi &amp; kariermu
            </h1>

            <p className="mt-5 max-w-md text-sm leading-relaxed text-slate-600 sm:text-base">
              Keriva hadir membantu pencari kerja membangun profil profesional,
              CV ATS, dan terhubung dengan perusahaan terbaik melalui kecerdasan
              buatan.
            </p>

            {/* 2 Pill Buttons */}
            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              <Link
                href="/register"
                className="inline-flex items-center rounded-full bg-blue-600 px-6 py-3 text-xs font-semibold text-white shadow-sm shadow-blue-600/25 transition-all hover:bg-blue-700 active:scale-95 sm:text-sm"
              >
                Mulai Sekarang
              </Link>
              <Link
                href="/cari-lowongan"
                className="inline-flex items-center rounded-full border border-slate-300 bg-white px-6 py-3 text-xs font-semibold text-slate-800 transition-all hover:border-blue-300 hover:text-blue-600 active:scale-95 sm:text-sm"
              >
                Jelajahi Lowongan
              </Link>
            </div>

            {/* 3 Kolom Statistik ala Referensi */}
            <div className="mt-12 flex flex-wrap items-center gap-6 sm:gap-8">
              <div>
                <p className="font-display text-2xl font-bold tracking-tight text-slate-900">
                  15,2K
                </p>
                <p className="mt-0.5 text-xs font-medium text-slate-500">
                  Talenta aktif
                </p>
              </div>

              <div className="h-9 w-px bg-slate-200" aria-hidden="true" />

              <div>
                <p className="font-display text-2xl font-bold tracking-tight text-slate-900">
                  4,5K
                </p>
                <p className="mt-0.5 text-xs font-medium text-slate-500">
                  Perusahaan mitra
                </p>
              </div>

              <div className="h-9 w-px bg-slate-200" aria-hidden="true" />

              <div className="flex flex-col items-start">
                <svg
                  viewBox="0 0 42 22"
                  fill="none"
                  className="h-6 w-11 text-slate-900"
                  aria-hidden="true"
                >
                  <circle
                    cx="13"
                    cy="11"
                    r="8.5"
                    stroke="currentColor"
                    strokeWidth="2.2"
                  />
                  <circle
                    cx="27"
                    cy="11"
                    r="8.5"
                    stroke="currentColor"
                    strokeWidth="2.2"
                  />
                </svg>
                <p className="mt-1 text-xs font-medium text-slate-500">
                  AI Talent Match
                </p>
              </div>
            </div>
          </div>

          {/* Kolom Kanan: HeroAbout.png */}
          <div className="flex justify-center lg:col-span-6 lg:justify-end">
            <Image
              src="/HeroAbout.png"
              alt="Tentang Keriva"
              width={640}
              height={520}
              priority
              unoptimized
              className="h-auto w-full max-w-lg object-contain"
            />
          </div>
        </div>
      </main>

      {/* Section Visi & Misi (3 Stacked & Tilted Cards ala Referensi) */}
      <section className="overflow-hidden border-t border-slate-100 bg-slate-50/70 py-20 sm:py-28">
        <div className="mx-auto grid max-w-6xl items-center gap-14 px-6 lg:grid-cols-12">
          {/* Kolom Kiri: Penjelasan Visi & Misi */}
          <div className="lg:col-span-5">
            <p className="text-xs font-bold uppercase tracking-widest text-blue-600">
              Visi &amp; Misi Keriva
            </p>
            <h2 className="mt-2 font-display text-3xl font-bold leading-tight tracking-tight text-slate-900 sm:text-4xl">
              Menghubungkan potensi nyata dengan peluang yang tepat
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-slate-600 sm:text-base">
              Kami percaya setiap talenta memiliki potensi unik yang layak
              ditemukan, dan setiap perusahaan berhak mendapatkan kandidat
              terbaik secara cepat dan objektif.
            </p>

            <div className="mt-7 space-y-3 text-sm text-slate-700">
              <div className="flex items-start gap-2.5">
                <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-blue-600" />
                <p>
                  <strong className="text-slate-900">Visi:</strong> Ekosistem
                  karier berbasis AI dengan akses setara bagi talenta Indonesia.
                </p>
              </div>
              <div className="flex items-start gap-2.5">
                <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-sky-500" />
                <p>
                  <strong className="text-slate-900">Misi:</strong> Memperkuat
                  profil &amp; CV ATS talenta serta mempercepat rekrutmen
                  industri.
                </p>
              </div>
            </div>
          </div>

          {/* Kolom Kanan: 3 Kartu Miring Saling Bertumpuk */}
          <div className="lg:col-span-7">
            {/* Desktop / Tablet: Staggered Stacked Tilted Cards */}
            <div className="relative mx-auto hidden h-[410px] w-full max-w-[540px] sm:block">
              {/* Kartu 3 (Kanan Atas, soft sky-blue bersih) */}
              <article className="group absolute right-0 top-0 z-10 w-[260px] -rotate-2 overflow-hidden rounded-2xl border border-sky-200 bg-sky-50/95 shadow-[0_18px_45px_rgba(37,99,235,0.08)] transition-all duration-300 hover:z-30 hover:rotate-0 hover:-translate-y-1">
                <div className="flex items-center gap-2 border-b border-sky-200/70 bg-white/80 px-4 py-2.5 backdrop-blur-sm">
                  <span className="flex h-5 w-5 items-center justify-center rounded-md bg-sky-600 text-white">
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      className="h-3 w-3"
                      stroke="currentColor"
                      strokeWidth="2.2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                    >
                      <rect x="2" y="7" width="20" height="14" rx="2" />
                      <path d="M16 7V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2" />
                    </svg>
                  </span>
                  <span className="font-display text-xs font-bold text-slate-800">
                    Misi · Industri
                  </span>
                </div>
                <div className="p-5">
                  <p className="text-[11px] font-medium text-slate-500">
                    Fokus Rekrutmen:
                  </p>
                  <h3 className="mt-1 font-display text-base font-bold leading-snug text-slate-900">
                    AI Job Decomposer &amp; Talent Matching yang akurat
                  </h3>
                  <div className="mt-5 border-t border-sky-200/60 pt-3">
                    <p className="text-xs font-bold text-slate-800">
                      Seleksi Transparan
                    </p>
                    <p className="mt-0.5 text-[11px] text-slate-500">
                      Cepat · Terukur · Real-time
                    </p>
                  </div>
                </div>
              </article>

              {/* Kartu 1 (Kiri Bawah, biru Keriva kontras & hidup) */}
              <article className="group absolute bottom-2 left-0 z-10 w-[265px] -rotate-6 overflow-hidden rounded-2xl border border-blue-500 bg-gradient-to-br from-blue-600 via-blue-600 to-sky-500 text-white shadow-[0_20px_50px_rgba(37,99,235,0.28)] transition-all duration-300 hover:z-30 hover:rotate-0 hover:-translate-y-1">
                <div className="flex items-center gap-2 border-b border-white/15 bg-white/10 px-4 py-2.5 backdrop-blur-sm">
                  <span className="flex h-5 w-5 items-center justify-center rounded-md bg-white text-blue-600">
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      className="h-3 w-3"
                      stroke="currentColor"
                      strokeWidth="2.2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                    >
                      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                      <polyline points="14 2 14 8 20 8" />
                    </svg>
                  </span>
                  <span className="font-display text-xs font-bold text-white">
                    Misi · Talenta
                  </span>
                </div>
                <div className="p-5">
                  <p className="text-[11px] font-medium text-blue-100">
                    Fokus Kandidat:
                  </p>
                  <h3 className="mt-1 font-display text-base font-bold leading-snug text-white">
                    Bangun profil, portofolio &amp; CV ATS siap kerja
                  </h3>
                  <div className="mt-5 border-t border-white/15 pt-3">
                    <p className="text-xs font-bold text-white">
                      Potensi Terverifikasi
                    </p>
                    <p className="mt-0.5 text-[11px] text-blue-100">
                      Karier · Proyek · Sertifikasi
                    </p>
                  </div>
                </div>
              </article>

              {/* Kartu 2 (Tengah Depan, putih bersih dengan Logo Keriva) */}
              <article className="group absolute left-1/2 top-20 z-20 w-[275px] -translate-x-1/2 rotate-3 overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-[0_24px_60px_rgba(15,23,42,0.14)] transition-all duration-300 hover:z-30 hover:rotate-0 hover:-translate-y-1">
                <div className="flex items-center gap-2 border-b border-slate-100 bg-slate-50/90 px-4 py-2.5">
                  <span className="flex h-5 w-5 items-center justify-center rounded-md border border-slate-200 bg-white p-0.5">
                    <Image
                      src="/LogoOnlyNoText.png"
                      alt="Keriva"
                      width={16}
                      height={16}
                      className="h-full w-full object-contain"
                    />
                  </span>
                  <span className="font-display text-xs font-bold text-slate-900">
                    Visi Keriva
                  </span>
                </div>
                <div className="p-5">
                  <p className="text-[11px] font-medium text-slate-400">
                    Tujuan Utama:
                  </p>
                  <h3 className="mt-1 font-display text-lg font-bold leading-snug text-slate-900">
                    Ekosistem karier AI terdepan di Indonesia.
                  </h3>
                  <div className="mt-6 border-t border-slate-100 pt-3">
                    <p className="text-xs font-bold text-slate-900">
                      Akses Setara
                    </p>
                    <p className="mt-0.5 text-[11px] text-slate-400">
                      Talenta × Perusahaan
                    </p>
                  </div>
                </div>
              </article>
            </div>

            {/* Mobile Fallback Stack */}
            <div className="space-y-4 sm:hidden">
              {[
                {
                  badge: "Visi Keriva",
                  label: "Tujuan Utama:",
                  title: "Ekosistem karier AI terdepan di Indonesia.",
                  footer: "Akses Setara · Talenta × Perusahaan",
                  cardClass: "border-slate-200 bg-white",
                },
                {
                  badge: "Misi · Talenta",
                  label: "Fokus Kandidat:",
                  title: "Bangun profil, portofolio & CV ATS siap kerja",
                  footer: "Potensi Terverifikasi · Karier & Sertifikasi",
                  cardClass:
                    "border-blue-200 bg-gradient-to-br from-blue-100 via-sky-50 to-blue-100",
                },
                {
                  badge: "Misi · Industri",
                  label: "Fokus Rekrutmen:",
                  title: "AI Job Decomposer & Talent Matching yang akurat",
                  footer: "Seleksi Transparan · Cepat & Terukur",
                  cardClass:
                    "border-sky-200 bg-gradient-to-br from-sky-100 via-blue-50 to-sky-100",
                },
              ].map((card) => (
                <article
                  key={card.badge}
                  className={`overflow-hidden rounded-2xl border shadow-sm ${card.cardClass}`}
                >
                  <div className="border-b border-slate-200/60 bg-white/75 px-4 py-2.5 text-xs font-bold text-slate-800">
                    {card.badge}
                  </div>
                  <div className="p-4">
                    <p className="text-[11px] text-slate-500">{card.label}</p>
                    <h3 className="mt-1 font-display text-base font-bold text-slate-900">
                      {card.title}
                    </h3>
                    <p className="mt-3 border-t border-slate-200/50 pt-2.5 text-[11px] font-semibold text-slate-600">
                      {card.footer}
                    </p>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Section Pilar Teknologi & Keunggulan AI Keriva (Bento Grid 2 + 3 ala Referensi) */}
      <section className="bg-white py-20 sm:py-28">
        <div className="mx-auto max-w-6xl px-6">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-xs font-bold uppercase tracking-widest text-blue-600">
              Pilar Teknologi Keriva
            </p>
            <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
              Keunggulan AI untuk talenta &amp; industri
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base">
              Dirancang untuk mempercepat proses penyusunan karier kandidat dan
              seleksi kandidat oleh perusahaan dalam satu platform terintegrasi.
            </p>
          </div>

          <div className="mt-12 grid grid-cols-1 gap-5 lg:grid-cols-6">
            {/* Card 1 (Lebar Atas Kiri): AI Job Decomposer */}
            <article className="group flex flex-col justify-between overflow-hidden rounded-3xl border border-slate-200/80 bg-white p-6 shadow-[0_10px_30px_rgba(15,23,42,0.03)] transition-all hover:border-blue-200 hover:shadow-[0_16px_40px_rgba(37,99,235,0.08)] lg:col-span-3">
              <div className="relative flex h-48 items-center justify-center overflow-hidden rounded-2xl bg-gradient-to-b from-blue-100/80 via-sky-50/60 to-slate-50/40 p-4">
                <div
                  aria-hidden="true"
                  className="absolute top-3 h-28 w-28 rounded-full border-8 border-blue-200/70 bg-white/80"
                />
                <div className="relative z-10 flex w-full items-center justify-center gap-3">
                  <div className="w-44 -rotate-3 rounded-xl border border-slate-200/90 bg-white p-3 shadow-md transition-transform duration-300 group-hover:rotate-0">
                    <div className="flex items-center justify-between text-[10px]">
                      <span className="font-bold text-slate-800">
                        Frontend Module
                      </span>
                      <span className="font-semibold text-blue-600">
                        Role #1
                      </span>
                    </div>
                    <p className="mt-1 text-[9px] text-emerald-600 font-semibold">
                      ● Teridentifikasi AI
                    </p>
                    <div className="mt-2 border-t border-slate-100 pt-2 flex items-center justify-between text-[10px]">
                      <span className="font-bold text-slate-800">
                        API Integration
                      </span>
                      <span className="font-semibold text-blue-600">
                        Role #2
                      </span>
                    </div>
                  </div>

                  <div className="w-40 rotate-3 rounded-xl border border-slate-200/90 bg-white p-3 shadow-md transition-transform duration-300 group-hover:rotate-0">
                    <div className="flex items-center gap-2">
                      <span className="flex h-5 w-5 items-center justify-center rounded-md bg-blue-600 text-[10px] font-bold text-white">
                        AI
                      </span>
                      <span className="text-[10px] font-bold text-slate-800">
                        Decomposer
                      </span>
                    </div>
                    <p className="mt-1.5 text-[9px] text-slate-500">
                      Job description &amp; kualifikasi tersusun otomatis
                    </p>
                  </div>
                </div>
              </div>

              <div className="mt-5">
                <h3 className="font-display text-lg font-bold text-slate-900">
                  AI Job Decomposer
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-500 sm:text-sm">
                  Memecah kebutuhan proyek bisnis secara otomatis menjadi posisi,
                  tanggung jawab, dan kualifikasi terstruktur.
                </p>
              </div>
            </article>

            {/* Card 2 (Lebar Atas Kanan): ATS CV Generator */}
            <article className="group flex flex-col justify-between overflow-hidden rounded-3xl border border-slate-200/80 bg-white p-6 shadow-[0_10px_30px_rgba(15,23,42,0.03)] transition-all hover:border-blue-200 hover:shadow-[0_16px_40px_rgba(37,99,235,0.08)] lg:col-span-3">
              <div className="relative flex h-48 items-center justify-center gap-4 overflow-hidden rounded-2xl bg-slate-50/80 p-4">
                {/* Dokumen CV Mini */}
                <div className="relative h-36 w-28 shrink-0 rounded-xl border border-slate-200 bg-white p-3 shadow-sm">
                  <div className="h-2.5 w-12 rounded-full bg-blue-600/80" />
                  <div className="mt-2 space-y-1.5">
                    <div className="h-1.5 w-full rounded-full bg-slate-100" />
                    <div className="h-1.5 w-5/6 rounded-full bg-slate-100" />
                    <div className="h-1.5 w-4/6 rounded-full bg-slate-100" />
                    <div className="mt-3 h-1.5 w-full rounded-full bg-slate-100" />
                    <div className="h-1.5 w-3/4 rounded-full bg-slate-100" />
                  </div>
                  <span className="absolute -bottom-2 -right-2 flex h-7 w-7 items-center justify-center rounded-full border-2 border-white bg-blue-600 text-[9px] font-bold text-white shadow">
                    ATS
                  </span>
                </div>

                {/* Daftar Tahap Profil & CV */}
                <div className="space-y-1.5">
                  {[
                    "01 · Ringkasan & Data Diri",
                    "02 · Riwayat Karier & Proyek",
                    "03 · Pendidikan & Sertifikasi",
                    "04 · Siap Unduh & Lamar",
                  ].map((step, i) => (
                    <div
                      key={step}
                      style={{ marginLeft: `${i * 6}px` }}
                      className="rounded-lg border border-slate-200/80 bg-white px-3 py-1.5 text-[10px] font-semibold text-slate-700 shadow-xs"
                    >
                      {step}
                    </div>
                  ))}
                </div>
              </div>

              <div className="mt-5">
                <h3 className="font-display text-lg font-bold text-slate-900">
                  ATS CV Generator
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-500 sm:text-sm">
                  Susun CV berstandar ATS langkah demi langkah yang tersimpan dan
                  sinkron langsung dengan halaman profilmu.
                </p>
              </div>
            </article>

            {/* Card 3 (Bawah Kiri): AI Talent Matching */}
            <article className="group flex flex-col justify-between overflow-hidden rounded-3xl border border-slate-200/80 bg-white p-6 shadow-[0_10px_30px_rgba(15,23,42,0.03)] transition-all hover:border-blue-200 hover:shadow-[0_16px_40px_rgba(37,99,235,0.08)] lg:col-span-2">
              <div className="relative flex h-40 items-center justify-center overflow-hidden rounded-2xl bg-gradient-to-b from-slate-50/80 to-blue-50/40 p-4">
                {/* Garis Lengkung Bezier Halus */}
                <svg
                  viewBox="0 0 260 130"
                  fill="none"
                  className="pointer-events-none absolute inset-0 h-full w-full"
                  aria-hidden="true"
                >
                  {/* Kiri ke Tengah */}
                  <path
                    d="M 46 28 C 82 28, 86 65, 130 65"
                    stroke="#BFDBFE"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                  />
                  <path
                    d="M 38 65 C 76 65, 92 65, 130 65"
                    stroke="#93C5FD"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                  />
                  <path
                    d="M 46 102 C 82 102, 86 65, 130 65"
                    stroke="#BFDBFE"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                  />
                  {/* Kanan ke Tengah */}
                  <path
                    d="M 214 28 C 178 28, 174 65, 130 65"
                    stroke="#BFDBFE"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                  />
                  <path
                    d="M 222 65 C 184 65, 168 65, 130 65"
                    stroke="#93C5FD"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                  />
                  <path
                    d="M 214 102 C 178 102, 174 65, 130 65"
                    stroke="#BFDBFE"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                  />
                </svg>

                <div className="relative z-10 flex w-full items-center justify-between px-1">
                  {/* Avatar Kiri */}
                  <div className="flex flex-col gap-3">
                    {[
                      {
                        src: "https://randomuser.me/api/portraits/women/44.jpg",
                        shift: "translate-x-2",
                      },
                      {
                        src: "https://randomuser.me/api/portraits/men/32.jpg",
                        shift: "-translate-x-1",
                      },
                      {
                        src: "https://randomuser.me/api/portraits/women/68.jpg",
                        shift: "translate-x-2",
                      },
                    ].map((node, i) => (
                      <div
                        key={i}
                        className={`relative h-8 w-8 overflow-hidden rounded-full border-2 border-white bg-blue-100 shadow-sm transition-transform duration-300 group-hover:scale-105 ${node.shift}`}
                      >
                        <Image
                          src={node.src}
                          alt="Kandidat"
                          fill
                          unoptimized
                          className="object-cover"
                        />
                      </div>
                    ))}
                  </div>

                  {/* Hub Tengah Keriva AI */}
                  <div className="relative flex h-12 w-12 items-center justify-center rounded-2xl border border-blue-200 bg-white p-2 shadow-lg shadow-blue-600/15 ring-4 ring-blue-100/70 transition-transform duration-300 group-hover:scale-110">
                    <Image
                      src="/LogoOnlyNoText.png"
                      alt="Keriva AI"
                      width={28}
                      height={28}
                      className="h-full w-full object-contain"
                    />
                  </div>

                  {/* Avatar & Match Kanan */}
                  <div className="flex flex-col gap-3">
                    {[
                      {
                        src: "https://randomuser.me/api/portraits/men/75.jpg",
                        shift: "-translate-x-2",
                      },
                      {
                        src: "https://randomuser.me/api/portraits/women/26.jpg",
                        shift: "translate-x-1",
                      },
                      {
                        src: "https://randomuser.me/api/portraits/men/22.jpg",
                        shift: "-translate-x-2",
                      },
                    ].map((node, i) => (
                      <div
                        key={i}
                        className={`relative h-8 w-8 overflow-hidden rounded-full border-2 border-white bg-blue-100 shadow-sm transition-transform duration-300 group-hover:scale-105 ${node.shift}`}
                      >
                        <Image
                          src={node.src}
                          alt="Kandidat"
                          fill
                          unoptimized
                          className="object-cover"
                        />
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="mt-5">
                <h3 className="font-display text-lg font-bold text-slate-900">
                  AI Talent Matching
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-500 sm:text-sm">
                  Menilai kecocokan skill, proyek, dan pengalaman kandidat
                  terhadap lowongan perusahaan secara otomatis.
                </p>
              </div>
            </article>

            {/* Card 4 (Bawah Tengah): Undangan AI & Seleksi Cepat */}
            <article className="group flex flex-col justify-between overflow-hidden rounded-3xl border border-slate-200/80 bg-white p-6 shadow-[0_10px_30px_rgba(15,23,42,0.03)] transition-all hover:border-blue-200 hover:shadow-[0_16px_40px_rgba(37,99,235,0.08)] lg:col-span-2">
              <div className="relative flex h-40 items-center justify-center overflow-hidden rounded-2xl bg-slate-50/70 p-4">
                <div
                  aria-hidden="true"
                  className="h-28 w-28 rounded-full border-2 border-dashed border-blue-200 bg-blue-50/70"
                />
                <div className="absolute w-44 -rotate-3 rounded-xl border border-slate-200/80 bg-white/90 px-3.5 py-2.5 text-[10px] text-slate-400 shadow-sm">
                  Draf Undangan AI
                </div>
                <div className="absolute mt-4 w-44 rotate-2 rounded-xl border border-blue-100 bg-white px-3.5 py-3 shadow-md transition-transform duration-300 group-hover:rotate-0">
                  <div className="flex items-center gap-2">
                    <span className="h-2 w-2 rounded-full bg-blue-600" />
                    <span className="text-[11px] font-bold text-slate-900">
                      Siap Diundang
                    </span>
                  </div>
                  <p className="mt-0.5 text-[10px] text-slate-500">
                    Kirim jadwal wawancara 1 klik
                  </p>
                </div>
              </div>

              <div className="mt-5">
                <h3 className="font-display text-lg font-bold text-slate-900">
                  Undangan AI Terpadu
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-500 sm:text-sm">
                  Susun dan kirim draf undangan wawancara otomatis ke kandidat
                  berstatus Siap Diundang dengan cepat.
                </p>
              </div>
            </article>

            {/* Card 5 (Bawah Kanan): Profil & Sertifikasi Cloud */}
            <article className="group flex flex-col justify-between overflow-hidden rounded-3xl border border-slate-200/80 bg-white p-6 shadow-[0_10px_30px_rgba(15,23,42,0.03)] transition-all hover:border-blue-200 hover:shadow-[0_16px_40px_rgba(37,99,235,0.08)] lg:col-span-2">
              <div className="relative flex h-40 items-center justify-center overflow-hidden rounded-2xl bg-gradient-to-b from-blue-50/60 to-slate-50/40 p-4">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute h-28 w-28 rounded-full bg-blue-400/15 blur-2xl"
                />
                <div className="relative z-10 grid grid-cols-3 gap-2.5">
                  {/* Kiri Atas: pudar */}
                  <div className="h-10 w-10 rounded-xl border border-slate-200/50 bg-white/50 opacity-50" />

                  {/* Tengah Atas: Dokumen PDF */}
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-blue-100 bg-white text-[10px] font-bold text-blue-600 shadow-xs transition-transform duration-300 group-hover:-translate-y-0.5">
                    PDF
                  </div>

                  {/* Kanan Atas: pudar */}
                  <div className="h-10 w-10 rounded-xl border border-slate-200/50 bg-white/50 opacity-50" />

                  {/* Kiri Tengah: Foto Profil */}
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200/80 bg-white text-slate-600 shadow-xs transition-transform duration-300 group-hover:-translate-x-0.5">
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
                      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                      <circle cx="12" cy="7" r="4" />
                    </svg>
                  </div>

                  {/* Tengah: Perisai Keamanan Keriva */}
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600 to-sky-500 text-white shadow-lg shadow-blue-600/25 ring-4 ring-blue-100/80 transition-transform duration-300 group-hover:scale-110">
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      className="h-5 w-5"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                    >
                      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                      <path d="m9 12 2 2 4-4" />
                    </svg>
                  </div>

                  {/* Kanan Tengah: Cloud S3 */}
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200/80 bg-white text-sky-600 shadow-xs transition-transform duration-300 group-hover:translate-x-0.5">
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
                      <path d="M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9Z" />
                    </svg>
                  </div>

                  {/* Kiri Bawah: pudar */}
                  <div className="h-10 w-10 rounded-xl border border-slate-200/50 bg-white/50 opacity-50" />

                  {/* Tengah Bawah: Sertifikat / Award */}
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-blue-100 bg-white text-blue-600 shadow-xs transition-transform duration-300 group-hover:translate-y-0.5">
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
                      <circle cx="12" cy="8" r="5" />
                      <path d="M8.5 13 7 22l5-3 5 3-1.5-9" />
                    </svg>
                  </div>

                  {/* Kanan Bawah: pudar */}
                  <div className="h-10 w-10 rounded-xl border border-slate-200/50 bg-white/50 opacity-50" />
                </div>
              </div>

              <div className="mt-5">
                <h3 className="font-display text-lg font-bold text-slate-900">
                  Profil &amp; Sertifikasi Aman
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-500 sm:text-sm">
                  Berkas foto profil dan sertifikasi tersimpan aman di object
                  storage S3 dan mudah diverifikasi perusahaan.
                </p>
              </div>
            </article>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
