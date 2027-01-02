import { Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Footer } from "@/components/Footer";
import { KerivaLoader } from "@/components/KerivaLoader";
import { Navbar } from "@/components/Navbar";
import {
  getIndustryCompany,
  type IndustryCompanyDetail,
} from "@/lib/industryDirectory";

function toDisplay(value: string | null, fallback = "Belum tersedia"): string {
  return value && value.trim().length > 0 ? value : fallback;
}

function initials(name: string | null): string {
  if (!name) return "–";
  return name
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word[0]?.toUpperCase() ?? "")
    .join("");
}

async function IndustryDetailContent({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const company = await getIndustryCompany(id);
  if (!company) notFound();

  return <IndustryDetailView company={company} />;
}

function IndustryDetailView({ company }: { company: IndustryCompanyDetail }) {
  return (
    <div className="min-h-screen bg-[#f6f9ff] text-slate-900">
      <Navbar />

      <main className="mx-auto max-w-6xl px-4 pt-28 pb-24 sm:px-6 lg:px-8">
        {/* Tombol Kembali */}
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <Link
            href="/cari-industri"
            className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 transition-colors hover:border-blue-300 hover:text-blue-600"
          >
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
              <path d="M19 12H5" />
              <path d="M11 18l-6-6 6-6" />
            </svg>
            <span>Kembali ke Cari Industri</span>
          </Link>

          <Link
            href={`/cari-lowongan?q=${encodeURIComponent(company.name)}`}
            className="inline-flex items-center gap-2 rounded-full bg-blue-600 px-5 py-2 text-xs font-semibold text-white shadow-sm shadow-blue-600/20 transition-colors hover:bg-blue-700"
          >
            <span>Lihat {company.openJobsCount} Lowongan Aktif →</span>
          </Link>
        </div>

        {/* Hero Banner + Identitas Perusahaan */}
        <section className="overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-[0_10px_34px_rgba(15,23,42,0.03)]">
          <div className="relative h-40 w-full overflow-hidden bg-blue-600 sm:h-48">
            <Image
              src="/borderperusahaan.jpg"
              alt={`Banner ${company.name}`}
              fill
              priority
              unoptimized
              sizes="1152px"
              className="object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950/25 via-transparent to-transparent" />
          </div>

          <div className="px-6 pb-7 sm:px-8">
            <div className="relative flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              {/* Logo Perusahaan */}
              <div className="relative -mt-12 flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded-2xl border-4 border-white bg-white p-2.5 shadow-md sm:h-28 sm:w-28">
                {company.logoUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={company.logoUrl}
                    alt={`Logo ${company.name}`}
                    className="h-full w-full object-contain"
                  />
                ) : (
                  <span className="font-display text-2xl font-bold text-blue-600">
                    {initials(company.name)}
                  </span>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-bold text-blue-700">
                  {toDisplay(company.industry, "Industri Umum")}
                </span>
                {company.verified && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
                    <svg
                      viewBox="0 0 24 24"
                      fill="currentColor"
                      className="h-3.5 w-3.5"
                      aria-hidden="true"
                    >
                      <path d="M12 2l2.39 2.42 3.36-.46.46 3.36L21 9.71l-1.54 3.03L21 15.77l-2.79 2.39-.46 3.36-3.36-.46L12 23.48l-2.39-2.42-3.36.46-.46-3.36L3 15.77l1.54-3.03L3 9.71l2.79-2.39.46-3.36 3.36.46L12 2zm-1.2 13.4l5-5-1.4-1.4-3.6 3.59-1.6-1.59-1.4 1.4 3 3z" />
                    </svg>
                    Perusahaan Terverifikasi
                  </span>
                )}
              </div>
            </div>

            <div className="mt-4">
              <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                {company.name}
              </h1>
              {company.tagline && (
                <p className="mt-1 text-sm font-medium text-blue-600">
                  {company.tagline}
                </p>
              )}
              <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-slate-500">
                <span className="inline-flex items-center gap-1.5">
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    className="h-3.5 w-3.5 text-slate-400"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
                    <circle cx="12" cy="10" r="3" />
                  </svg>
                  {toDisplay(company.location, "Indonesia")}
                </span>
                {company.companySize && <span>{company.companySize}</span>}
                {company.foundedYear && (
                  <span>Berdiri {company.foundedYear}</span>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* Grid 2 Kolom: Konten Utama (Kiri) + Sidebar Info/PIC/Legalitas (Kanan) */}
        <div className="mt-7 grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Kolom Kiri */}
          <div className="space-y-6 lg:col-span-8">
            {/* Tentang Perusahaan */}
            <section className="rounded-3xl border border-slate-200/80 bg-white p-6 sm:p-7">
              <h2 className="font-display text-lg font-bold text-slate-900">
                Tentang Perusahaan
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-slate-600">
                {toDisplay(
                  company.about,
                  "Perusahaan ini belum menambahkan deskripsi."
                )}
              </p>
            </section>

            {/* Visi & Misi */}
            <section className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <div className="rounded-3xl border border-slate-200/80 bg-white p-6">
                <span className="inline-block rounded-lg bg-blue-50 px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider text-blue-700">
                  Visi
                </span>
                <p className="mt-3 text-sm leading-relaxed text-slate-700">
                  {toDisplay(company.vision, "Belum diisi.")}
                </p>
              </div>
              <div className="rounded-3xl border border-slate-200/80 bg-white p-6">
                <span className="inline-block rounded-lg bg-sky-50 px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider text-sky-700">
                  Misi
                </span>
                <p className="mt-3 text-sm leading-relaxed text-slate-700">
                  {toDisplay(company.mission, "Belum diisi.")}
                </p>
              </div>
            </section>

            {/* Budaya Kerja */}
            {company.cultureValues.length > 0 && (
              <section className="rounded-3xl border border-slate-200/80 bg-white p-6 sm:p-7">
                <h2 className="font-display text-lg font-bold text-slate-900">
                  Nilai &amp; Budaya Kerja
                </h2>
                <div className="mt-4 grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                  {company.cultureValues.map((val) => (
                    <div
                      key={val.title}
                      className="rounded-2xl border border-slate-100 bg-slate-50/80 p-4"
                    >
                      <h3 className="font-display text-sm font-bold text-slate-900">
                        {val.title}
                      </h3>
                      {val.desc && (
                        <p className="mt-1 text-xs leading-relaxed text-slate-600">
                          {val.desc}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* Tech Stack & Benefit */}
            {(company.techStacks.length > 0 ||
              company.benefits.length > 0) && (
              <section className="space-y-6 rounded-3xl border border-slate-200/80 bg-white p-6 sm:p-7">
                {company.techStacks.length > 0 && (
                  <div>
                    <h2 className="font-display text-lg font-bold text-slate-900">
                      Teknologi &amp; Tools
                    </h2>
                    <div className="mt-3 flex flex-wrap gap-2">
                      {company.techStacks.map((tech) => (
                        <span
                          key={tech}
                          className="rounded-full border border-slate-200 bg-slate-50 px-3.5 py-1.5 text-xs font-semibold text-slate-700"
                        >
                          {tech}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {company.benefits.length > 0 && (
                  <div
                    className={
                      company.techStacks.length > 0
                        ? "border-t border-slate-100 pt-5"
                        : undefined
                    }
                  >
                    <h2 className="font-display text-lg font-bold text-slate-900">
                      Benefit &amp; Fasilitas Karyawan
                    </h2>
                    <div className="mt-3 flex flex-wrap gap-2">
                      {company.benefits.map((benefit) => (
                        <span
                          key={benefit}
                          className="rounded-full border border-emerald-200 bg-emerald-50 px-3.5 py-1.5 text-xs font-semibold text-emerald-700"
                        >
                          ✓ {benefit}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </section>
            )}

            {/* Lowongan Aktif Perusahaan */}
            <section className="rounded-3xl border border-slate-200/80 bg-white p-6 sm:p-7">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="font-display text-lg font-bold text-slate-900">
                  Lowongan Aktif di {company.name}
                </h2>
                <Link
                  href={`/cari-lowongan?q=${encodeURIComponent(company.name)}`}
                  className="text-xs font-semibold text-blue-600 hover:underline"
                >
                  Lihat semua ({company.openJobsCount}) →
                </Link>
              </div>

              {company.openJobs.length === 0 ? (
                <p className="mt-4 rounded-2xl border border-dashed border-slate-200 bg-slate-50/60 p-6 text-center text-xs text-slate-500 sm:text-sm">
                  Belum ada lowongan aktif dari perusahaan ini saat ini.
                </p>
              ) : (
                <div className="mt-4 space-y-3">
                  {company.openJobs.map((job) => (
                    <div
                      key={job.id}
                      className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200/80 p-4 transition-colors hover:border-blue-200"
                    >
                      <div>
                        <h3 className="font-display text-sm font-bold text-slate-900">
                          {job.title}
                        </h3>
                        <p className="mt-1 text-xs text-slate-500">
                          {job.location} · {job.workplaceOption ?? "-"} ·{" "}
                          {job.workType ?? "-"}
                        </p>
                        <p className="mt-1 text-xs font-semibold text-slate-700">
                          {job.salary}
                        </p>
                      </div>
                      <Link
                        href={`/lowongan/${job.id}`}
                        className="rounded-full bg-slate-900 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-blue-600"
                      >
                        Lihat Detail &amp; Lamar →
                      </Link>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>

          {/* Kolom Kanan: Sidebar Data Perusahaan, PIC, dan Legalitas */}
          <aside className="space-y-5 lg:col-span-4">
            {/* Informasi & Kontak Perusahaan */}
            <div className="rounded-3xl border border-slate-200/80 bg-white p-6">
              <h3 className="font-display text-sm font-bold text-slate-900">
                Informasi Perusahaan
              </h3>
              <dl className="mt-4 space-y-3 text-xs">
                <div>
                  <dt className="text-slate-400">Alamat Kantor</dt>
                  <dd className="mt-0.5 font-medium text-slate-700">
                    {toDisplay(company.address, "Belum tersedia")}
                  </dd>
                </div>
                <div>
                  <dt className="text-slate-400">Website</dt>
                  <dd className="mt-0.5 font-semibold text-blue-600 break-all">
                    {toDisplay(company.website, "Belum tersedia")}
                  </dd>
                </div>
                <div>
                  <dt className="text-slate-400">Email Rekrutmen</dt>
                  <dd className="mt-0.5 font-medium text-slate-700">
                    {toDisplay(company.email, "Belum tersedia")}
                  </dd>
                </div>
                <div>
                  <dt className="text-slate-400">Telepon</dt>
                  <dd className="mt-0.5 font-medium text-slate-700">
                    {toDisplay(company.phone, "Belum tersedia")}
                  </dd>
                </div>
                <div className="grid grid-cols-2 gap-2 pt-1">
                  <div>
                    <dt className="text-slate-400">LinkedIn</dt>
                    <dd className="mt-0.5 truncate font-medium text-slate-700">
                      {toDisplay(company.linkedin, "—")}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-slate-400">Instagram</dt>
                    <dd className="mt-0.5 truncate font-medium text-slate-700">
                      {toDisplay(company.instagram, "—")}
                    </dd>
                  </div>
                </div>
              </dl>
            </div>

            {/* Penanggung Jawab (PIC) */}
            <div className="rounded-3xl border border-slate-200/80 bg-white p-6">
              <h3 className="font-display text-sm font-bold text-slate-900">
                Penanggung Jawab (PIC)
              </h3>
              <div className="mt-3 flex items-center gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-blue-600 text-xs font-bold text-white">
                  {initials(company.picName)}
                </div>
                <div>
                  <p className="font-display text-sm font-bold text-slate-900">
                    {toDisplay(company.picName, "Belum tersedia")}
                  </p>
                  <p className="text-xs text-slate-500">
                    {toDisplay(company.picRole, "Kontak Perusahaan")}
                  </p>
                </div>
              </div>
              <div className="mt-3 space-y-1 border-t border-slate-100 pt-3 text-xs text-slate-600">
                <p>Email: {toDisplay(company.picEmail, "—")}</p>
                <p>Telp: {toDisplay(company.picPhone, "—")}</p>
              </div>
            </div>

            {/* Legalitas & Verifikasi */}
            <div className="rounded-3xl border border-slate-200/80 bg-white p-6">
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-display text-sm font-bold text-slate-900">
                  Legalitas &amp; Verifikasi
                </h3>
                <span
                  className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                    company.verified
                      ? "bg-emerald-50 text-emerald-700"
                      : "bg-amber-50 text-amber-700"
                  }`}
                >
                  {company.verified ? "Terverifikasi" : "Dalam Proses"}
                </span>
              </div>
              <dl className="mt-4 space-y-2.5 text-xs">
                <div>
                  <dt className="text-slate-400">Nama Badan Usaha</dt>
                  <dd className="mt-0.5 font-semibold text-slate-800">
                    {toDisplay(company.legalEntity, "—")}
                  </dd>
                </div>
                <div>
                  <dt className="text-slate-400">Nomor Induk Berusaha (NIB)</dt>
                  <dd className="mt-0.5 font-semibold text-slate-800">
                    {toDisplay(company.nib, "—")}
                  </dd>
                </div>
                <div>
                  <dt className="text-slate-400">NPWP Perusahaan</dt>
                  <dd className="mt-0.5 font-semibold text-slate-800">
                    {toDisplay(company.npwp, "—")}
                  </dd>
                </div>
              </dl>
            </div>
          </aside>
        </div>
      </main>

      <Footer />
    </div>
  );
}

export default function IndustryCompanyDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[#f6f9ff] p-10">
          <KerivaLoader label="Memuat profil perusahaan..." />
        </div>
      }
    >
      <IndustryDetailContent params={params} />
    </Suspense>
  );
}
