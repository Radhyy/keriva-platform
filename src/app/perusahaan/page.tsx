import Image from "next/image";
import Link from "next/link";
import { Footer } from "@/components/Footer";
import { Navbar } from "@/components/Navbar";

const stats = [
  {
    value: "AI Decomposer",
    label: "Pecah kebutuhan bisnis jadi role & JD otomatis",
  },
  {
    value: "Smart Ranking",
    label: "Urutkan kandidat berdasarkan kecocokan skill",
  },
  {
    value: "1 Platform",
    label: "Kelola lowongan, seleksi pelamar, hingga rekrutmen",
  },
];

const recruitmentPoints = [
  "Tinjau profil dan CV kandidat secara lengkap dalam satu tampilan terstruktur.",
  "Pilih kandidat potensial yang ingin diundang ke tahap seleksi berikutnya.",
  "AI membantu menyusun draf email undangan wawancara secara otomatis.",
  "Industri meninjau dan menyetujui undangan sebelum dikirimkan ke kandidat.",
  "Kandidat dapat langsung menerima atau menolak undangan yang dikirim.",
];

const notificationPoints = [
  "Notifikasi lowongan dan rekomendasi pekerjaan yang relevan.",
  "Notifikasi pembaruan status lamaran secara real-time.",
  "Notifikasi undangan seleksi langsung dari industri.",
];

const recruitmentStages = [
  {
    eyebrow: "Menyusun kebutuhan",
    title: "AI Job Decomposer",
    description:
      "Cukup tuliskan kebutuhan proyekmu, AI otomatis memecahnya menjadi role spesifik lengkap dengan deskripsi pekerjaan dan kualifikasi.",
    href: "/register",
  },
  {
    eyebrow: "Menjangkau kandidat",
    title: "AI Talent Matching",
    description:
      "Temukan dan ranking kandidat terbaik secara otomatis berdasarkan kecocokan profil, keterampilan, pengalaman, dan minat.",
    href: "/register",
  },
  {
    eyebrow: "Mengevaluasi kompetensi",
    title: "Skill Gap & Readiness",
    description:
      "Lihat perbandingan kompetensi kandidat terhadap kualifikasi posisi sehingga proses penyaringan berjalan lebih cepat dan objektif.",
    href: "/register",
  },
  {
    eyebrow: "Mengelola undangan",
    title: "AI Email & Undangan",
    description:
      "Pilih kandidat yang ingin diundang, biarkan AI menyusun draf email undangan, tinjau hasilnya, lalu kirimkan langsung ke kandidat.",
    href: "/register",
  },
  {
    eyebrow: "Memantau hasil",
    title: "Statistik & Notifikasi",
    description:
      "Pantau status lamaran, respons penerimaan undangan kandidat, serta performa setiap lowongan dalam satu tampilan terpadu.",
    href: "/register",
  },
];

export default function PerusahaanPage() {
  return (
    <div className="min-h-screen bg-white text-slate-900">
      <Navbar />

      <main>
        {/* Hero Section Perusahaan */}
        <section className="relative flex min-h-[calc(100vh-2rem)] items-center bg-white pt-32 pb-16 sm:pt-36 sm:pb-20">
          <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-10">
            <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-10">
              {/* Sisi Kiri: Copy, CTA, & Stats */}
              <div className="lg:col-span-6">
                <h1 className="font-display text-4xl font-bold tracking-tight text-slate-900 sm:text-5xl lg:text-[3.25rem] lg:leading-[1.12]">
                  Cari Karyawan dan Kelola Rekrutmen dalam{" "}
                  <span className="text-blue-600">Satu Platform</span>
                </h1>

                <p className="mt-6 max-w-xl text-base leading-relaxed text-slate-500 sm:text-lg">
                  Cukup tuliskan kebutuhan proyekmu, biarkan AI menyusun role
                  dan deskripsi pekerjaan otomatis, lalu temukan serta seleksi
                  kandidat terbaik dalam satu tempat.
                </p>

                <div className="mt-9 flex flex-wrap items-center gap-4">
                  <Link
                    href="/perusahaan/register"
                    className="inline-flex items-center gap-2.5 rounded-full bg-blue-600 px-7 py-3.5 text-sm font-semibold text-white shadow-lg shadow-blue-600/25 transition-all hover:-translate-y-0.5 hover:bg-blue-700"
                  >
                    <span>Mulai Rekrutmen Gratis</span>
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
                  </Link>
                </div>

                <p className="mt-5 text-sm text-slate-500">
                  Sudah punya akun perusahaan?{" "}
                  <Link
                    href="/perusahaan/login"
                    className="font-semibold text-blue-600 underline decoration-blue-200 underline-offset-4 hover:text-blue-700"
                  >
                    Masuk
                  </Link>
                </p>

                {/* 3 Statistik / Keunggulan di Bawah */}
                <div className="mt-12 grid grid-cols-1 gap-6 border-t border-slate-100 pt-8 sm:grid-cols-3">
                  {stats.map((item) => (
                    <div key={item.value}>
                      <p className="font-display text-lg font-bold text-blue-600 sm:text-xl">
                        {item.value}
                      </p>
                      <p className="mt-1 text-xs leading-relaxed text-slate-500">
                        {item.label}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Sisi Kanan: AssetHeroPerusahaan.png tanpa border/wrapper */}
              <div className="flex items-center justify-center lg:col-span-6 lg:justify-end">
                <Image
                  src="/AssetHeroPerusahaan.png"
                  alt="Ilustrasi platform rekrutmen perusahaan Keriva"
                  width={620}
                  height={500}
                  priority
                  className="h-auto w-full max-w-md object-contain lg:max-w-[33rem]"
                />
              </div>
            </div>
          </div>
        </section>

        {/* Section 2: Pengelolaan Kandidat, Undangan AI, & Notifikasi */}
        <section className="border-t border-slate-100 bg-slate-50/50 py-20 sm:py-24">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-10">
            <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-12">
              {/* Sisi Kiri: Daftar Poin Proses Rekrutmen & Notifikasi */}
              <div className="lg:col-span-6">
                <h2 className="font-display text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl lg:leading-[1.18]">
                  Pengelolaan Kandidat dan Undangan{" "}
                  <span className="text-blue-600">Lebih Terarah</span>
                </h2>

                <ul className="mt-7 space-y-4">
                  {recruitmentPoints.map((point) => (
                    <li key={point} className="flex items-start gap-3">
                      <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-blue-200 bg-blue-50 text-blue-600">
                        <svg
                          viewBox="0 0 24 24"
                          fill="none"
                          className="h-3 w-3"
                          stroke="currentColor"
                          strokeWidth="2.5"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          aria-hidden="true"
                        >
                          <polyline points="20 6 9 17 4 12" />
                        </svg>
                      </span>
                      <span className="text-sm leading-relaxed text-slate-600 sm:text-[15px]">
                        {point}
                      </span>
                    </li>
                  ))}
                </ul>

                <div className="mt-9 border-t border-slate-200/80 pt-7">
                  <h3 className="font-display text-lg font-bold text-slate-900">
                    Notifikasi Rekrutmen Terintegrasi
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-slate-500">
                    Pastikan industri dan kandidat selalu terhubung di setiap
                    tahap seleksi melalui sistem notifikasi otomatis:
                  </p>
                  <ul className="mt-3.5 space-y-2">
                    {notificationPoints.map((item) => (
                      <li
                        key={item}
                        className="flex items-center gap-2.5 text-sm text-slate-600"
                      >
                        <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-blue-600" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Sisi Kanan: AssetSection2Perusahaan.png tanpa border/wrapper */}
              <div className="flex items-center justify-center lg:col-span-6 lg:justify-end">
                <Image
                  src="/AssetSection2Perusahaan.png"
                  alt="Ilustrasi pengelolaan kandidat dan undangan AI Keriva"
                  width={640}
                  height={520}
                  className="h-auto w-full max-w-md object-contain lg:max-w-[34rem]"
                />
              </div>
            </div>
          </div>
        </section>

        {/* Section 3: Fitur untuk Setiap Tahap Rekrutmen */}
        <section className="bg-white py-20 sm:py-24">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-10">
            <h2 className="font-display text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
              Fitur untuk Setiap Tahap Rekrutmen
            </h2>

            <div className="mt-10 divide-y divide-slate-100 border-t border-b border-slate-100">
              {recruitmentStages.map((stage) => (
                <Link
                  key={stage.title}
                  href={stage.href}
                  className="group grid grid-cols-1 items-center gap-4 px-4 py-6 transition-colors hover:bg-blue-50/60 sm:px-6 lg:grid-cols-12 lg:gap-8"
                >
                  <div className="lg:col-span-4">
                    <p className="text-xs font-medium text-slate-500">
                      {stage.eyebrow}
                    </p>
                    <h3 className="font-display mt-1 text-xl font-bold text-slate-900 transition-colors group-hover:text-blue-600">
                      {stage.title}
                    </h3>
                  </div>

                  <p className="text-sm leading-relaxed text-slate-600 lg:col-span-7 sm:text-[15px]">
                    {stage.description}
                  </p>

                  <div className="flex lg:col-span-1 lg:justify-end">
                    <span className="flex h-10 w-10 items-center justify-center rounded-full border border-slate-200 bg-white text-blue-600 transition-all group-hover:border-blue-600 group-hover:bg-blue-600 group-hover:text-white">
                      <svg
                        viewBox="0 0 24 24"
                        fill="none"
                        className="h-4 w-4"
                        stroke="currentColor"
                        strokeWidth="2.1"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden="true"
                      >
                        <path d="M5 12h14" />
                        <path d="M13 6l6 6-6 6" />
                      </svg>
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
