"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { AlertDialog } from "@/components/AlertDialog";
import { CompanySidebar } from "@/components/CompanySidebar";
import { KerivaLoader } from "@/components/KerivaLoader";

type CompanyTab = "profil" | "budaya" | "legalitas";
type PageStatus = "loading" | "ready" | "unauthenticated" | "error";

type CultureValue = {
  title: string;
  desc: string;
};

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
  cultureValues: CultureValue[];
};

const EMPTY_COMPANY_PROFILE: CompanyProfileData = {
  name: "",
  tagline: "",
  industry: "",
  companySize: "",
  foundedYear: "",
  location: "",
  address: "",
  website: "",
  email: "",
  phone: "",
  linkedin: "",
  instagram: "",
  about: "",
  vision: "",
  mission: "",
  picName: "",
  picRole: "",
  picEmail: "",
  picPhone: "",
  legalEntity: "",
  nib: "",
  npwp: "",
  logoUrl: null,
  benefits: [],
  techStacks: [],
  cultureValues: [],
};

function text(value: unknown): string {
  return typeof value === "string" ? value : "";
}

function textList(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return value.filter((item): item is string => typeof item === "string");
}

/** Mengubah baris CompanyProfile dari API menjadi bentuk yang dipakai halaman. */
function toCompanyProfile(profile: Record<string, unknown>): CompanyProfileData {
  const culture = Array.isArray(profile.cultureValues)
    ? profile.cultureValues
    : [];

  return {
    name: text(profile.name),
    tagline: text(profile.tagline),
    industry: text(profile.industry),
    companySize: text(profile.companySize),
    foundedYear: text(profile.foundedYear),
    location: text(profile.location),
    address: text(profile.address),
    website: text(profile.website),
    email: text(profile.email),
    phone: text(profile.phone),
    linkedin: text(profile.linkedin),
    instagram: text(profile.instagram),
    about: text(profile.about),
    vision: text(profile.vision),
    mission: text(profile.mission),
    picName: text(profile.picName),
    picRole: text(profile.picRole),
    picEmail: text(profile.picEmail),
    picPhone: text(profile.picPhone),
    legalEntity: text(profile.legalEntity),
    nib: text(profile.nib),
    npwp: text(profile.npwp),
    logoUrl: typeof profile.logoUrl === "string" ? profile.logoUrl : null,
    benefits: textList(profile.benefits),
    techStacks: textList(profile.techStacks),
    cultureValues: culture.map((item) => {
      const row = (item ?? {}) as Record<string, unknown>;
      return { title: text(row.title), desc: text(row.desc) };
    }),
  };
}

/** "Judul | Deskripsi" per baris <-> daftar nilai budaya. */
function cultureToText(values: CultureValue[]): string {
  return values
    .map((item) => (item.desc ? `${item.title} | ${item.desc}` : item.title))
    .join("\n");
}

function parseCultureText(value: string): CultureValue[] {
  return value
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const [title, ...rest] = line.split("|");
      return { title: title.trim(), desc: rest.join("|").trim() };
    })
    .filter((item) => item.title.length > 0);
}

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

function Field({
  label,
  value,
  onChange,
  required = false,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  required?: boolean;
}) {
  return (
    <div>
      <label className="mb-1 block text-xs font-semibold text-slate-700">
        {label}
      </label>
      <input
        type="text"
        value={value}
        required={required}
        onChange={(e) => onChange(e.target.value)}
        className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm text-slate-900 outline-none focus:border-blue-500"
      />
    </div>
  );
}

function TextAreaField({
  label,
  value,
  onChange,
  rows = 3,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  rows?: number;
}) {
  return (
    <div>
      <label className="mb-1 block text-xs font-semibold text-slate-700">
        {label}
      </label>
      <textarea
        rows={rows}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm text-slate-900 outline-none focus:border-blue-500"
      />
    </div>
  );
}

export default function CompanyProfilePage() {
  const [company, setCompany] = useState<CompanyProfileData>(EMPTY_COMPANY_PROFILE);
  const [status, setStatus] = useState<PageStatus>("loading");
  const [activeTab, setActiveTab] = useState<CompanyTab>("profil");
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [draft, setDraft] = useState<CompanyProfileData>(EMPTY_COMPANY_PROFILE);
  const [cultureDraft, setCultureDraft] = useState("");
  const [newBenefit, setNewBenefit] = useState("");
  const [newTech, setNewTech] = useState("");
  const [saving, setSaving] = useState(false);
  const [logoUploading, setLogoUploading] = useState(false);
  const [successAlert, setSuccessAlert] = useState<string | null>(null);
  const [errorAlert, setErrorAlert] = useState<string | null>(null);
  const logoInputRef = useRef<HTMLInputElement>(null);

  const applyProfile = useCallback((profile: Record<string, unknown>) => {
    setCompany(toCompanyProfile(profile));
  }, []);

  // Pemuatan awal: setState dipanggil di dalam callback `.then`.
  useEffect(() => {
    fetch("/api/company/profile", { cache: "no-store" })
      .then(async (response) => {
        if (response.status === 401) {
          setStatus("unauthenticated");
          return;
        }
        const data = (await response.json().catch(() => ({}))) as {
          profile?: Record<string, unknown>;
        };
        if (!response.ok || !data.profile) {
          setStatus("error");
          return;
        }
        applyProfile(data.profile);
        setStatus("ready");
      })
      .catch(() => setStatus("error"));
  }, [applyProfile]);

  /** Kirim perubahan ke backend (PATCH /api/company/profile). */
  const patchProfile = async (payload: Record<string, unknown>) => {
    const response = await fetch("/api/company/profile", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = (await response.json().catch(() => ({}))) as {
      profile?: Record<string, unknown>;
      error?: string;
    };
    if (!response.ok || !data.profile) {
      throw new Error(data.error ?? "Gagal menyimpan perubahan.");
    }
    return data.profile;
  };

  const openEditModal = () => {
    setDraft(company);
    setCultureDraft(cultureToText(company.cultureValues));
    setIsEditOpen(true);
  };

  const handleLogoPick = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    setLogoUploading(true);
    setErrorAlert(null);

    try {
      const form = new FormData();
      form.append("file", file);
      const response = await fetch("/api/company/profile/logo", {
        method: "POST",
        body: form,
      });
      const data = (await response.json().catch(() => ({}))) as {
        logoUrl?: string;
        error?: string;
      };
      if (!response.ok || !data.logoUrl) {
        setErrorAlert(data.error ?? "Gagal mengunggah logo.");
        return;
      }
      setCompany((prev) => ({ ...prev, logoUrl: data.logoUrl ?? null }));
      setDraft((prev) => ({ ...prev, logoUrl: data.logoUrl ?? null }));
      setSuccessAlert("Logo perusahaan berhasil diperbarui.");
    } catch {
      setErrorAlert("Tidak dapat terhubung ke server.");
    } finally {
      setLogoUploading(false);
    }
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!draft.name.trim()) {
      setErrorAlert("Nama perusahaan wajib diisi.");
      return;
    }

    setSaving(true);
    setErrorAlert(null);

    try {
      const profile = await patchProfile({
        ...draft,
        cultureValues: parseCultureText(cultureDraft),
      });
      applyProfile(profile);
      setIsEditOpen(false);
      setSuccessAlert("Profil perusahaan berhasil diperbarui.");
      if (typeof window !== "undefined") {
        window.dispatchEvent(new Event("keriva:account-updated"));
      }
    } catch (error) {
      setErrorAlert(
        error instanceof Error ? error.message : "Gagal menyimpan perubahan."
      );
    } finally {
      setSaving(false);
    }
  };

  /** Simpan daftar benefit/teknologi ke backend setelah diubah. */
  const patchLists = async (next: Pick<CompanyProfileData, "benefits" | "techStacks">) => {
    setCompany((prev) => ({ ...prev, ...next }));
    setErrorAlert(null);
    try {
      const profile = await patchProfile(next);
      applyProfile(profile);
    } catch (error) {
      setErrorAlert(
        error instanceof Error ? error.message : "Gagal menyimpan perubahan."
      );
    }
  };

  const addBenefit = () => {
    const trimmed = newBenefit.trim();
    if (!trimmed || company.benefits.includes(trimmed)) return;
    setNewBenefit("");
    void patchLists({
      benefits: [...company.benefits, trimmed],
      techStacks: company.techStacks,
    });
  };

  const removeBenefit = (item: string) => {
    void patchLists({
      benefits: company.benefits.filter((b) => b !== item),
      techStacks: company.techStacks,
    });
  };

  const addTech = () => {
    const trimmed = newTech.trim();
    if (!trimmed || company.techStacks.includes(trimmed)) return;
    setNewTech("");
    void patchLists({
      benefits: company.benefits,
      techStacks: [...company.techStacks, trimmed],
    });
  };

  const removeTech = (item: string) => {
    void patchLists({
      benefits: company.benefits,
      techStacks: company.techStacks.filter((t) => t !== item),
    });
  };

  const isReady = status === "ready";

  return (
    <div className="flex min-h-screen bg-slate-50/70 text-slate-900">
      <CompanySidebar />

      <div className="flex-1 px-4 py-6 sm:px-8 lg:px-10 lg:py-8">
        <div className="mx-auto max-w-6xl space-y-6">
          {status === "loading" && (
            <div className="rounded-3xl border border-slate-200/80 bg-white p-10">
              <KerivaLoader label="Memuat profil perusahaan..." />
            </div>
          )}

          {status === "unauthenticated" && (
            <div className="rounded-3xl border border-dashed border-slate-200 bg-white p-10 text-center">
              <p className="font-display text-base font-bold text-slate-800">
                Masuk ke portal perusahaan untuk melihat profil
              </p>
              <Link
                href="/perusahaan/login"
                className="mt-3 inline-block text-xs font-semibold text-blue-600 hover:underline"
              >
                Masuk ke portal perusahaan
              </Link>
            </div>
          )}

          {status === "error" && (
            <div className="rounded-3xl border border-dashed border-red-200 bg-white p-10 text-center">
              <p className="font-display text-base font-bold text-slate-800">
                Gagal memuat profil perusahaan
              </p>
              <button
                type="button"
                onClick={() => {
                  setStatus("loading");
                  window.location.reload();
                }}
                className="mt-3 cursor-pointer text-xs font-semibold text-blue-600 hover:underline"
              >
                Coba lagi
              </button>
            </div>
          )}

          {isReady && (
            <>
              {/* Header Banner & Identitas Perusahaan */}
              <section className="overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-[0_10px_34px_rgba(15,23,42,0.03)]">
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
                        {company.name || "Nama Perusahaan"}
                      </h1>
                    </div>
                    <p className="mt-1 text-sm font-medium text-blue-600">
                      {company.tagline || "Tambahkan tagline perusahaan Anda"}
                    </p>

                    <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-slate-500">
                      {company.location && (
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
                      )}
                      {company.industry && (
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
                      )}
                      {company.companySize && (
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
                      )}
                      {company.website && (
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
                      )}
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
                        {company.about ||
                          "Belum ada deskripsi perusahaan. Klik Edit untuk menambahkan."}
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
                          {
                            label: "Ukuran Perusahaan",
                            value: company.companySize,
                          },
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
                          {company.address || "-"}
                        </p>
                      </div>
                    </section>

                    {/* Benefit & Fasilitas */}
                    <section className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm">
                      <h2 className="font-display text-lg font-bold text-slate-900">
                        Benefit &amp; Fasilitas Karyawan
                      </h2>
                      {company.benefits.length === 0 && (
                        <p className="mt-3 text-xs text-slate-500">
                          Belum ada benefit yang ditambahkan.
                        </p>
                      )}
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
                      {company.techStacks.length === 0 && (
                        <p className="mt-3 text-xs text-slate-500">
                          Belum ada teknologi yang ditambahkan.
                        </p>
                      )}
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
                            {company.picName || "-"}
                          </p>
                          <p className="truncate text-xs text-slate-500">
                            {company.picRole || "Belum diisi"}
                          </p>
                        </div>
                      </div>
                      <div className="mt-4 space-y-2 border-t border-slate-100 pt-4 text-xs text-slate-600">
                        <p>
                          <span className="font-semibold text-slate-400">
                            Email:{" "}
                          </span>
                          {company.picEmail || "-"}
                        </p>
                        <p>
                          <span className="font-semibold text-slate-400">
                            Telepon:{" "}
                          </span>
                          {company.picPhone || "-"}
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
                      {company.vision || "Belum diisi."}
                    </p>
                  </section>

                  <section className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm">
                    <span className="inline-block rounded-full bg-emerald-50 px-3 py-1 text-[11px] font-bold text-emerald-700">
                      Misi Perusahaan
                    </span>
                    <p className="mt-3 text-sm leading-relaxed text-slate-700">
                      {company.mission || "Belum diisi."}
                    </p>
                  </section>

                  <section className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm md:col-span-2">
                    <div className="flex items-center justify-between gap-2">
                      <h2 className="font-display text-lg font-bold text-slate-900">
                        Nilai &amp; Budaya Kerja
                      </h2>
                      <button
                        type="button"
                        onClick={openEditModal}
                        className="cursor-pointer text-xs font-semibold text-blue-600 hover:underline"
                      >
                        Edit
                      </button>
                    </div>
                    {company.cultureValues.length === 0 ? (
                      <p className="mt-3 text-xs text-slate-500">
                        Belum ada nilai budaya. Tambahkan lewat Edit Profil
                        Perusahaan.
                      </p>
                    ) : (
                      <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
                        {company.cultureValues.map((value) => (
                          <div
                            key={value.title}
                            className="rounded-2xl border border-slate-100 bg-slate-50/70 p-4"
                          >
                            <h3 className="font-display text-sm font-bold text-slate-900">
                              {value.title}
                            </h3>
                            <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                              {value.desc}
                            </p>
                          </div>
                        ))}
                      </div>
                    )}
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
                        Data legalitas digunakan untuk verifikasi kredibilitas
                        perusahaan di portal Keriva.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={openEditModal}
                      className="cursor-pointer text-xs font-semibold text-blue-600 hover:underline"
                    >
                      Edit
                    </button>
                  </div>

                  <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-3">
                    <div className="rounded-2xl border border-slate-100 bg-slate-50/70 p-4">
                      <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                        Nama Badan Usaha
                      </p>
                      <p className="mt-1 text-sm font-bold text-slate-900">
                        {company.legalEntity || "-"}
                      </p>
                    </div>
                    <div className="rounded-2xl border border-slate-100 bg-slate-50/70 p-4">
                      <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                        Nomor Induk Berusaha (NIB)
                      </p>
                      <p className="mt-1 text-sm font-bold text-slate-900">
                        {company.nib || "-"}
                      </p>
                    </div>
                    <div className="rounded-2xl border border-slate-100 bg-slate-50/70 p-4">
                      <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                        NPWP Perusahaan
                      </p>
                      <p className="mt-1 text-sm font-bold text-slate-900">
                        {company.npwp || "-"}
                      </p>
                    </div>
                  </div>
                </section>
              )}
            </>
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
              className="max-h-[78vh] space-y-5 overflow-y-auto p-6"
            >
              {/* Upload Logo ke S3 */}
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
                    JPG, PNG, atau WebP maksimal 3 MB. Langsung diunggah ke
                    penyimpanan S3.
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
                    disabled={logoUploading}
                    onClick={() => logoInputRef.current?.click()}
                    className="mt-2 cursor-pointer rounded-full border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-semibold text-slate-700 hover:border-blue-300 hover:text-blue-600 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {logoUploading
                      ? "Mengunggah..."
                      : draft.logoUrl
                        ? "Ganti Logo"
                        : "Pilih Logo"}
                  </button>
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <Field
                  label="Nama Perusahaan"
                  value={draft.name}
                  onChange={(name) => setDraft({ ...draft, name })}
                  required
                />
                <Field
                  label="Tagline"
                  value={draft.tagline}
                  onChange={(tagline) => setDraft({ ...draft, tagline })}
                />
                <Field
                  label="Bidang Industri"
                  value={draft.industry}
                  onChange={(industry) => setDraft({ ...draft, industry })}
                />
                <Field
                  label="Ukuran Perusahaan"
                  value={draft.companySize}
                  onChange={(companySize) => setDraft({ ...draft, companySize })}
                />
                <Field
                  label="Tahun Berdiri"
                  value={draft.foundedYear}
                  onChange={(foundedYear) => setDraft({ ...draft, foundedYear })}
                />
                <Field
                  label="Lokasi Utama"
                  value={draft.location}
                  onChange={(location) => setDraft({ ...draft, location })}
                />
                <Field
                  label="Website"
                  value={draft.website}
                  onChange={(website) => setDraft({ ...draft, website })}
                />
                <Field
                  label="Email Resmi"
                  value={draft.email}
                  onChange={(email) => setDraft({ ...draft, email })}
                />
                <Field
                  label="Telepon / WhatsApp"
                  value={draft.phone}
                  onChange={(phone) => setDraft({ ...draft, phone })}
                />
                <Field
                  label="LinkedIn"
                  value={draft.linkedin}
                  onChange={(linkedin) => setDraft({ ...draft, linkedin })}
                />
                <Field
                  label="Instagram"
                  value={draft.instagram}
                  onChange={(instagram) => setDraft({ ...draft, instagram })}
                />
              </div>

              <TextAreaField
                label="Alamat Kantor Pusat"
                value={draft.address}
                onChange={(address) => setDraft({ ...draft, address })}
                rows={2}
              />

              <TextAreaField
                label="Tentang Perusahaan"
                value={draft.about}
                onChange={(about) => setDraft({ ...draft, about })}
              />

              <div className="grid gap-4 sm:grid-cols-2">
                <TextAreaField
                  label="Visi Perusahaan"
                  value={draft.vision}
                  onChange={(vision) => setDraft({ ...draft, vision })}
                />
                <TextAreaField
                  label="Misi Perusahaan"
                  value={draft.mission}
                  onChange={(mission) => setDraft({ ...draft, mission })}
                />
              </div>

              <TextAreaField
                label="Nilai & Budaya Kerja (satu nilai per baris, format: Judul | Deskripsi)"
                value={cultureDraft}
                onChange={setCultureDraft}
                rows={4}
              />

              <div>
                <p className="mb-2 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  Penanggung Jawab (PIC)
                </p>
                <div className="grid gap-4 sm:grid-cols-2">
                  <Field
                    label="Nama PIC"
                    value={draft.picName}
                    onChange={(picName) => setDraft({ ...draft, picName })}
                  />
                  <Field
                    label="Jabatan PIC"
                    value={draft.picRole}
                    onChange={(picRole) => setDraft({ ...draft, picRole })}
                  />
                  <Field
                    label="Email PIC"
                    value={draft.picEmail}
                    onChange={(picEmail) => setDraft({ ...draft, picEmail })}
                  />
                  <Field
                    label="Telepon PIC"
                    value={draft.picPhone}
                    onChange={(picPhone) => setDraft({ ...draft, picPhone })}
                  />
                </div>
              </div>

              <div>
                <p className="mb-2 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  Legalitas
                </p>
                <div className="grid gap-4 sm:grid-cols-3">
                  <Field
                    label="Nama Badan Usaha"
                    value={draft.legalEntity}
                    onChange={(legalEntity) =>
                      setDraft({ ...draft, legalEntity })
                    }
                  />
                  <Field
                    label="NIB"
                    value={draft.nib}
                    onChange={(nib) => setDraft({ ...draft, nib })}
                  />
                  <Field
                    label="NPWP"
                    value={draft.npwp}
                    onChange={(npwp) => setDraft({ ...draft, npwp })}
                  />
                </div>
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
                  disabled={saving}
                  className="cursor-pointer rounded-xl bg-blue-600 px-5 py-2 text-xs font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {saving ? "Menyimpan..." : "Simpan Perubahan"}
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

      <AlertDialog
        open={errorAlert !== null}
        variant="warning"
        title="Gagal Menyimpan"
        description={errorAlert ?? ""}
        onConfirm={() => setErrorAlert(null)}
      />
    </div>
  );
}
