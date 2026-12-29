"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { AlertDialog } from "@/components/AlertDialog";
import { CompanySidebar } from "@/components/CompanySidebar";

type CompanyTab = "profil" | "budaya" | "legalitas";

type CompanyProfileData = {
  name: string;
  tagline: string;
  industry: string;
  companySize: string;
  foundedYear: string;
  location: string;
  address: string;
  website: string;
  email: string;
  phone: string;
  linkedin: string;
  instagram: string;
  about: string;
  vision: string;
  mission: string;
  picName: string;
  picRole: string;
  picEmail: string;
  picPhone: string;
  legalEntity: string;
  nib: string;
  npwp: string;
  logoUrl: string | null;
  benefits: string[];
  techStacks: string[];
};

const INITIAL_COMPANY_PROFILE: CompanyProfileData = {
  name: "Elevra Digital Era",
  tagline: "Membangun Ekosistem Produk Digital & Talenta Teknologi Terbaik",
  industry: "Teknologi Informasi & Perangkat Lunak",
  companySize: "51 – 200 Karyawan",
  foundedYear: "2021",
  location: "Sidoarjo, Jawa Timur",
  address: "Jl. Raya Ahmad Yani No. 88, Kec. Waru, Kab. Sidoarjo, Jawa Timur 61256",
  website: "https://elevra.id",
  email: "elevradigitalera@gmail.com",
  phone: "+62 812-3456-7890",
  linkedin: "linkedin.com/company/elevra-digital-era",
  instagram: "@elevradigital.id",
  about:
    "Elevra Digital Era adalah perusahaan teknologi yang berfokus pada pengembangan platform web, integrasi kecerdasan buatan (AI), dan layanan transformasi digital bagi bisnis di Indonesia. Kami percaya talenta muda dengan potensi tinggi adalah kunci inovasi berkelanjutan.",
  vision:
    "Menjadi mitra teknologi terpercaya yang mempercepat pertumbuhan bisnis dan talenta digital di Asia Tenggara.",
  mission:
    "Menghadirkan produk perangkat lunak yang cepat, aman, dan berdampak nyata sekaligus menciptakan lingkungan kerja yang kolaboratif dan suportif.",
  picName: "Radhiyya Akbar",
  picRole: "Head of Talent & Engineering",
  picEmail: "hrd@elevra.id",
  picPhone: "+62 812-9876-5432",
  legalEntity: "PT Elevra Digital Era",
  nib: "1289000451234",
  npwp: "94.123.456.7-603.000",
  logoUrl: null,
  benefits: [
    "BPJS Kesehatan & Ketenagakerjaan",
    "Sistem Kerja Hybrid",
    "Tunjangan Pembelajaran & Sertifikasi",
    "Bonus Kinerja Tahunan",
    "Jam Kerja Fleksibel",
    "Laptop & Perangkat Kerja",
  ],
  techStacks: [
    "Next.js",
    "TypeScript",
    "React",
    "Node.js",
    "PostgreSQL",
    "Prisma",
    "Tailwind CSS",
    "AWS / S3",
  ],
};

function companyInitials(name: string): string {
  return (
    name
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((w) => w[0]?.toUpperCase() ?? "")
      .join("") || "PR"
  );
}

export default function CompanyProfilePage() {
  const [company, setCompany] = useState<CompanyProfileData>(
    INITIAL_COMPANY_PROFILE
  );
  const [activeTab, setActiveTab] = useState<CompanyTab>("profil");
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [draft, setDraft] = useState<CompanyProfileData>(INITIAL_COMPANY_PROFILE);
  const [newBenefit, setNewBenefit] = useState("");
  const [newTech, setNewTech] = useState("");
  const [successAlert, setSuccessAlert] = useState<string | null>(null);
  const logoInputRef = useRef<HTMLInputElement>(null);

  // Sinkronkan nama & PIC akun yang sedang login jika tersedia.
  useEffect(() => {
    let active = true;
    fetch("/api/auth/me", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then(
        (
          data: {
            user?: {
              name?: string;
              email?: string;
              role?: string;
              picName?: string | null;
            } | null;
          } | null
        ) => {
          if (!active || !data?.user || data.user.role !== "COMPANY") return;
          setCompany((prev) => ({
            ...prev,
            name: data.user?.name || prev.name,
            email: data.user?.email || prev.email,
            picName: data.user?.picName || prev.picName,
          }));
        }
      )
      .catch(() => undefined);
    return () => {
      active = false;
    };
  }, []);

  const openEditModal = () => {
    setDraft(company);
    setIsEditOpen(true);
  };

  const handleLogoPick = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    const previewUrl = URL.createObjectURL(file);
    setDraft((prev) => ({ ...prev, logoUrl: previewUrl }));
  };

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    setCompany(draft);
    setIsEditOpen(false);
    setSuccessAlert("Profil perusahaan berhasil diperbarui (tampilan UI).");
  };

  const addBenefit = () => {
    const trimmed = newBenefit.trim();
    if (!trimmed) return;
    setCompany((prev) => ({
      ...prev,
      benefits: prev.benefits.includes(trimmed)
        ? prev.benefits
        : [...prev.benefits, trimmed],
    }));
    setNewBenefit("");
  };

  const removeBenefit = (item: string) => {
    setCompany((prev) => ({
      ...prev,
      benefits: prev.benefits.filter((b) => b !== item),
    }));
  };

  const addTech = () => {
    const trimmed = newTech.trim();
    if (!trimmed) return;
    setCompany((prev) => ({
      ...prev,
      techStacks: prev.techStacks.includes(trimmed)
        ? prev.techStacks
        : [...prev.techStacks, trimmed],
    }));
    setNewTech("");
  };

  const removeTech = (item: string) => {
    setCompany((prev) => ({
      ...prev,
      techStacks: prev.techStacks.filter((t) => t !== item),
    }));
  };

  return (
    <div className="flex min-h-screen bg-slate-50/70 text-slate-900">
      <CompanySidebar />

      <div className="flex-1 px-4 py-6 sm:px-8 lg:px-10 lg:py-8">
        <div className="mx-auto max-w-6xl space-y-6">
          {/* Header Banner & Identitas Perusahaan */}
          <section className="overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-[0_10px_34px_rgba(15,23,42,0.03)]">
            {/* Border Banner pakai borderperusahaan.jpg */}
            <div className="relative h-40 w-full overflow-hidden bg-blue-600 sm:h-48">
              <Image
                src="/borderperusahaan.jpg"
                alt="Banner profil perusahaan"
                fill
                priority
                unoptimized
                className="object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/35 via-transparent to-transparent" />
            </div>

            <div className="px-6 pb-7 sm:px-8">
              <div className="relative flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                {/* Logo Perusahaan */}
                <div className="relative -mt-12 flex h-24 w-24 items-center justify-center overflow-hidden rounded-2xl border-4 border-white bg-white text-2xl font-bold text-blue-600 shadow-md sm:h-28 sm:w-28">
                  {company.logoUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={company.logoUrl}
                      alt={`Logo ${company.name}`}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center bg-blue-50 font-display text-2xl font-bold text-blue-600">
                      {companyInitials(company.name)}
                    </div>
                  )}
                </div>

                <button
                  type="button"
                  onClick={openEditModal}
                  className="inline-flex w-fit cursor-pointer items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 transition-all hover:border-blue-300 hover:text-blue-600 active:scale-95"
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
                    <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
                    <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
                  </svg>
                  <span>Edit Profil Perusahaan</span>
                </button>
              </div>

              <div className="mt-4">
                <div className="flex items-center gap-2">
                  <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                    {company.name}
                  </h1>
                  <span
                    title="Perusahaan Terverifikasi"
                    aria-label="Perusahaan Terverifikasi"
                    className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-blue-600 text-white"
                  >
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      className="h-3 w-3"
                      stroke="currentColor"
                      strokeWidth="3"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                    >
                      <polyline points="20 6 9 17 4 12" />
                    </svg>
                  </span>
                </div>
                <p className="mt-1 text-sm font-medium text-blue-600">
                  {company.tagline}
                </p>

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
                    {company.location}
                  </span>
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
                      <rect x="2" y="7" width="20" height="14" rx="2" />
                      <path d="M16 7V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2" />
                    </svg>
                    {company.industry}
                  </span>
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
                      <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
                      <circle cx="9" cy="7" r="4" />
                      <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
                      <path d="M16 3.13a4 4 0 0 1 0 7.75" />
                    </svg>
                    {company.companySize}
                  </span>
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
                      <circle cx="12" cy="12" r="10" />
                      <line x1="2" y1="12" x2="22" y2="12" />
                      <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
                    </svg>
                    {company.website}
                  </span>
                </div>
              </div>
            </div>
          </section>

          {/* Tabs */}
          <div className="flex flex-wrap items-center gap-2 border-b border-slate-200 pb-3">
            {(
              [
                { key: "profil", label: "Profil Perusahaan" },
                { key: "budaya", label: "Visi, Misi & Budaya Kerja" },
                { key: "legalitas", label: "Legalitas & Verifikasi" },
              ] as const
            ).map((tab) => {
              const active = activeTab === tab.key;
              return (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setActiveTab(tab.key)}
                  className={`cursor-pointer rounded-full px-5 py-2 text-xs font-semibold transition-all ${
                    active
                      ? "bg-slate-900 text-white shadow-sm"
                      : "bg-white text-slate-600 border border-slate-200 hover:border-blue-300 hover:text-blue-600"
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          {activeTab === "profil" && (
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
              {/* Kolom Kiri (2/3) */}
              <div className="space-y-6 lg:col-span-2">
                {/* Tentang Perusahaan */}
                <section className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm">
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="font-display text-lg font-bold text-slate-900">
                      Tentang Perusahaan
                    </h2>
                    <button
                      type="button"
                      onClick={openEditModal}
                      className="cursor-pointer text-xs font-semibold text-blue-600 hover:underline"
                    >
                      Edit
                    </button>
                  </div>
                  <p className="mt-3 text-sm leading-relaxed text-slate-600">
                    {company.about}
                  </p>
                </section>

                {/* Data Lengkap Perusahaan */}
                <section className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm">
                  <h2 className="font-display text-lg font-bold text-slate-900">
                    Informasi &amp; Data Perusahaan
                  </h2>
                  <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                    {[
                      { label: "Nama Perusahaan", value: company.name },
                      { label: "Bidang Industri", value: company.industry },
                      { label: "Ukuran Perusahaan", value: company.companySize },
                      { label: "Tahun Berdiri", value: company.foundedYear },
                      { label: "Email Resmi", value: company.email },
                      { label: "Telepon / WhatsApp", value: company.phone },
                      { label: "Website", value: company.website },
                      { label: "LinkedIn", value: company.linkedin },
                      { label: "Instagram", value: company.instagram },
                      { label: "Lokasi Utama", value: company.location },
                    ].map((row) => (
                      <div
                        key={row.label}
                        className="rounded-2xl border border-slate-100 bg-slate-50/60 px-4 py-3"
                      >
                        <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                          {row.label}
                        </p>
                        <p className="mt-1 text-sm font-semibold text-slate-800 break-words">
                          {row.value || "-"}
                        </p>
                      </div>
                    ))}
                  </div>

                  <div className="mt-4 rounded-2xl border border-slate-100 bg-slate-50/60 px-4 py-3">
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                      Alamat Kantor Pusat
                    </p>
                    <p className="mt-1 text-sm font-medium text-slate-800">
                      {company.address}
                    </p>
                  </div>
                </section>

                {/* Benefit & Fasilitas */}
                <section className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm">
                  <h2 className="font-display text-lg font-bold text-slate-900">
                    Benefit &amp; Fasilitas Karyawan
                  </h2>
                  <div className="mt-4 flex flex-wrap gap-2">
                    {company.benefits.map((benefit) => (
                      <span
                        key={benefit}
                        className="inline-flex items-center gap-2 rounded-full border border-blue-100 bg-blue-50/70 px-3.5 py-1.5 text-xs font-semibold text-blue-700"
                      >
                        <span>{benefit}</span>
                        <button
                          type="button"
                          onClick={() => removeBenefit(benefit)}
                          aria-label={`Hapus ${benefit}`}
                          className="cursor-pointer text-blue-400 hover:text-rose-600"
                        >
                          ×
                        </button>
                      </span>
                    ))}
                  </div>
                  <div className="mt-4 flex gap-2">
                    <input
                      type="text"
                      value={newBenefit}
                      onChange={(e) => setNewBenefit(e.target.value)}
                      placeholder="Tambah benefit baru (misal: Asuransi Gigi)..."
                      className="flex-1 rounded-xl border border-slate-200 px-3.5 py-2 text-xs text-slate-900 outline-none focus:border-blue-500"
                    />
                    <button
                      type="button"
                      onClick={addBenefit}
                      className="cursor-pointer rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-600"
                    >
                      + Tambah
                    </button>
                  </div>
                </section>

                {/* Tech Stack / Keahlian */}
                <section className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm">
                  <h2 className="font-display text-lg font-bold text-slate-900">
                    Teknologi &amp; Keahlian Utama
                  </h2>
                  <div className="mt-4 flex flex-wrap gap-2">
                    {company.techStacks.map((tech) => (
                      <span
                        key={tech}
                        className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-slate-50 px-3.5 py-1.5 text-xs font-semibold text-slate-700"
                      >
                        <span>{tech}</span>
                        <button
                          type="button"
                          onClick={() => removeTech(tech)}
                          aria-label={`Hapus ${tech}`}
                          className="cursor-pointer text-slate-400 hover:text-rose-600"
                        >
                          ×
                        </button>
                      </span>
                    ))}
                  </div>
                  <div className="mt-4 flex gap-2">
                    <input
                      type="text"
                      value={newTech}
                      onChange={(e) => setNewTech(e.target.value)}
                      placeholder="Tambah teknologi (misal: Docker, Python)..."
                      className="flex-1 rounded-xl border border-slate-200 px-3.5 py-2 text-xs text-slate-900 outline-none focus:border-blue-500"
                    />
                    <button
                      type="button"
                      onClick={addTech}
                      className="cursor-pointer rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-600"
                    >
                      + Tambah
                    </button>
                  </div>
                </section>
              </div>

              {/* Kolom Kanan (1/3) */}
              <div className="space-y-6">
                {/* PIC Rekrutmen */}
                <section className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm">
                  <h2 className="font-display text-base font-bold text-slate-900">
                    Penanggung Jawab (PIC)
                  </h2>
                  <div className="mt-4 flex items-center gap-3">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-blue-600 font-display text-sm font-bold text-white">
                      {companyInitials(company.picName)}
                    </div>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-bold text-slate-900">
                        {company.picName}
                      </p>
                      <p className="truncate text-xs text-slate-500">
                        {company.picRole}
                      </p>
                    </div>
                  </div>
                  <div className="mt-4 space-y-2 border-t border-slate-100 pt-4 text-xs text-slate-600">
                    <p>
                      <span className="font-semibold text-slate-400">Email: </span>
                      {company.picEmail}
                    </p>
                    <p>
                      <span className="font-semibold text-slate-400">Telepon: </span>
                      {company.picPhone}
                    </p>
                  </div>
                </section>

                {/* Tautan Cepat */}
                <section className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm">
                  <h2 className="font-display text-base font-bold text-slate-900">
                    Aksi Rekrutmen Cepat
                  </h2>
                  <div className="mt-4 space-y-2.5">
                    <Link
                      href="/perusahaan/lowongan-saya"
                      className="flex items-center justify-between rounded-2xl border border-slate-200 px-4 py-3 text-xs font-semibold text-slate-700 transition-colors hover:border-blue-300 hover:bg-blue-50/50 hover:text-blue-700"
                    >
                      <span>Kelola Lowongan Saya</span>
                      <span>→</span>
                    </Link>
                    <Link
                      href="/perusahaan/ai-job-decomposer"
                      className="flex items-center justify-between rounded-2xl border border-slate-200 px-4 py-3 text-xs font-semibold text-slate-700 transition-colors hover:border-blue-300 hover:bg-blue-50/50 hover:text-blue-700"
                    >
                      <span>Buka AI Job Decomposer</span>
                      <span>→</span>
                    </Link>
                    <Link
                      href="/perusahaan/kandidat"
                      className="flex items-center justify-between rounded-2xl border border-slate-200 px-4 py-3 text-xs font-semibold text-slate-700 transition-colors hover:border-blue-300 hover:bg-blue-50/50 hover:text-blue-700"
                    >
                      <span>Tinjau Kandidat &amp; Pelamar</span>
                      <span>→</span>
                    </Link>
                  </div>
                </section>
              </div>
            </div>
          )}

          {activeTab === "budaya" && (
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              <section className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm">
                <span className="inline-block rounded-full bg-blue-50 px-3 py-1 text-[11px] font-bold text-blue-700">
                  Visi Perusahaan
                </span>
                <p className="mt-3 text-sm leading-relaxed text-slate-700">
                  {company.vision}
                </p>
              </section>

              <section className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm">
                <span className="inline-block rounded-full bg-emerald-50 px-3 py-1 text-[11px] font-bold text-emerald-700">
                  Misi Perusahaan
                </span>
                <p className="mt-3 text-sm leading-relaxed text-slate-700">
                  {company.mission}
                </p>
              </section>

              <section className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm md:col-span-2">
                <h2 className="font-display text-lg font-bold text-slate-900">
                  Nilai &amp; Budaya Kerja
                </h2>
                <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
                  {[
                    {
                      title: "Kolaboratif & Terbuka",
                      desc: "Komunikasi lintas tim tanpa sekat hierarki kaku untuk mempercepat eksekusi produk.",
                    },
                    {
                      title: "Berbasis Dampak",
                      desc: "Setiap ide dan kode yang ditulis diukur dari manfaat nyatanya bagi pengguna.",
                    },
                    {
                      title: "Belajar Berkelanjutan",
                      desc: "Dukungan penuh untuk sertifikasi, mentoring teknis, dan eksplorasi teknologi AI terbaru.",
                    },
                  ].map((val) => (
                    <div
                      key={val.title}
                      className="rounded-2xl border border-slate-100 bg-slate-50/70 p-4"
                    >
                      <h3 className="font-display text-sm font-bold text-slate-900">
                        {val.title}
                      </h3>
                      <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                        {val.desc}
                      </p>
                    </div>
                  ))}
                </div>
              </section>
            </div>
          )}

          {activeTab === "legalitas" && (
            <section className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="font-display text-lg font-bold text-slate-900">
                    Legalitas &amp; Dokumen Perusahaan
                  </h2>
                  <p className="mt-0.5 text-xs text-slate-500">
                    Data legalitas digunakan untuk verifikasi kredibilitas perusahaan di portal Keriva.
                  </p>
                </div>
                <span className="rounded-full bg-emerald-50 px-3.5 py-1.5 text-xs font-semibold text-emerald-700">
                  Terverifikasi
                </span>
              </div>

              <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div className="rounded-2xl border border-slate-100 bg-slate-50/70 p-4">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                    Nama Badan Usaha
                  </p>
                  <p className="mt-1 text-sm font-bold text-slate-900">
                    {company.legalEntity}
                  </p>
                </div>
                <div className="rounded-2xl border border-slate-100 bg-slate-50/70 p-4">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                    Nomor Induk Berusaha (NIB)
                  </p>
                  <p className="mt-1 text-sm font-bold text-slate-900">
                    {company.nib}
                  </p>
                </div>
                <div className="rounded-2xl border border-slate-100 bg-slate-50/70 p-4">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                    NPWP Perusahaan
                  </p>
                  <p className="mt-1 text-sm font-bold text-slate-900">
                    {company.npwp}
                  </p>
                </div>
              </div>
            </section>
          )}
        </div>
      </div>

      {/* Modal Edit Profil Perusahaan */}
      {isEditOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="edit-company-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-sm"
        >
          <div className="w-full max-w-2xl overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
              <h2
                id="edit-company-title"
                className="font-display text-lg font-bold text-slate-900"
              >
                Edit Profil Perusahaan
              </h2>
              <button
                type="button"
                onClick={() => setIsEditOpen(false)}
                aria-label="Tutup modal"
                className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                ✕
              </button>
            </div>

            <form
              onSubmit={handleSaveEdit}
              className="max-h-[78vh] space-y-4 overflow-y-auto p-6"
            >
              {/* Upload Logo Preview */}
              <div className="flex items-center gap-4 rounded-2xl border border-slate-200 bg-slate-50/70 p-4">
                <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-2xl border-2 border-white bg-blue-50 font-display text-lg font-bold text-blue-600 shadow-sm">
                  {draft.logoUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={draft.logoUrl}
                      alt="Preview logo"
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    companyInitials(draft.name)
                  )}
                </div>
                <div>
                  <p className="text-xs font-semibold text-slate-700">
                    Logo Perusahaan
                  </p>
                  <p className="mt-0.5 text-[11px] text-slate-500">
                    JPG, PNG, atau WebP. Disarankan rasio 1:1.
                  </p>
                  <input
                    ref={logoInputRef}
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={handleLogoPick}
                    className="hidden"
                  />
                  <button
                    type="button"
                    onClick={() => logoInputRef.current?.click()}
                    className="mt-2 cursor-pointer rounded-full border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-semibold text-slate-700 hover:border-blue-300 hover:text-blue-600"
                  >
                    {draft.logoUrl ? "Ganti Logo" : "Pilih Logo"}
                  </button>
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Nama Perusahaan
                  </label>
                  <input
                    type="text"
                    value={draft.name}
                    onChange={(e) =>
                      setDraft({ ...draft, name: e.target.value })
                    }
                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm text-slate-900 outline-none focus:border-blue-500"
                    required
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Tagline
                  </label>
                  <input
                    type="text"
                    value={draft.tagline}
                    onChange={(e) =>
                      setDraft({ ...draft, tagline: e.target.value })
                    }
                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm text-slate-900 outline-none focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Bidang Industri
                  </label>
                  <input
                    type="text"
                    value={draft.industry}
                    onChange={(e) =>
                      setDraft({ ...draft, industry: e.target.value })
                    }
                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm text-slate-900 outline-none focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Ukuran Perusahaan
                  </label>
                  <input
                    type="text"
                    value={draft.companySize}
                    onChange={(e) =>
                      setDraft({ ...draft, companySize: e.target.value })
                    }
                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm text-slate-900 outline-none focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Lokasi Utama
                  </label>
                  <input
                    type="text"
                    value={draft.location}
                    onChange={(e) =>
                      setDraft({ ...draft, location: e.target.value })
                    }
                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm text-slate-900 outline-none focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Website
                  </label>
                  <input
                    type="text"
                    value={draft.website}
                    onChange={(e) =>
                      setDraft({ ...draft, website: e.target.value })
                    }
                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm text-slate-900 outline-none focus:border-blue-500"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Tentang Perusahaan
                </label>
                <textarea
                  rows={3}
                  value={draft.about}
                  onChange={(e) =>
                    setDraft({ ...draft, about: e.target.value })
                  }
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm text-slate-900 outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Alamat Kantor Pusat
                </label>
                <input
                  type="text"
                  value={draft.address}
                  onChange={(e) =>
                    setDraft({ ...draft, address: e.target.value })
                  }
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm text-slate-900 outline-none focus:border-blue-500"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsEditOpen(false)}
                  className="cursor-pointer rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="cursor-pointer rounded-xl bg-blue-600 px-5 py-2 text-xs font-semibold text-white hover:bg-blue-700"
                >
                  Simpan Perubahan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <AlertDialog
        open={successAlert !== null}
        variant="success"
        title="Berhasil Disimpan"
        description={successAlert ?? ""}
        onConfirm={() => setSuccessAlert(null)}
      />
    </div>
  );
}
