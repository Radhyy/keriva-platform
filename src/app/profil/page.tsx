"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { EducationManager } from "@/components/EducationManager";
import { Footer } from "@/components/Footer";
import { Navbar } from "@/components/Navbar";
import { type LicenseItem, useProfileStore } from "@/lib/profileStore";

type TabKey = "profil" | "preferensi" | "dokumen" | "visibilitas";

const PORTFOLIO_PROJECTS = [
  {
    title: "Keriva AI Recruitment Web",
    stack: "Next.js · Tailwind CSS · AI Integration",
    summary:
      "Platform pencocokan talenta dan pemecah kebutuhan proyek otomatis berbasis AI.",
  },
  {
    title: "Cloud Infrastructure Monitor",
    stack: "Docker · Kubernetes · Prometheus",
    summary:
      "Dashboard pemantauan performa server dan container secara real-time.",
  },
];

type PreferenceItem = {
  id: string;
  label: string;
  value: string;
  sublabel?: string;
  isNew?: boolean;
  isSet: boolean;
};

const INITIAL_PREFERENCES: PreferenceItem[] = [
  {
    id: "availability",
    label: "Ketersediaan",
    value: "Tidak ditentukan",
    isSet: false,
  },
  {
    id: "desired-role",
    label: "Posisi yang dicari",
    value: "Website Developer",
    isNew: true,
    isSet: true,
  },
  {
    id: "job-type",
    label: "Jenis pekerjaan yang diharapkan",
    value: "Tidak ditentukan",
    isSet: false,
  },
  {
    id: "location",
    label: "Lokasi yang diharapkan",
    value: "Sidoarjo, Jawa Timur",
    isSet: true,
  },
  {
    id: "work-rights",
    label: "Hak bekerja",
    sublabel: "Indonesia",
    value: "Tidak ditentukan",
    isSet: false,
  },
  {
    id: "salary",
    label: "Gaji yang diharapkan",
    value: "IDR 2.000.000 per bulan",
    isSet: true,
  },
];

export default function ProfilePage() {
  const { profile, updateProfile } = useProfileStore();
  const [activeTab, setActiveTab] = useState<TabKey>("profil");
  const [isPublic, setIsPublic] = useState(true);
  const [editingSummary, setEditingSummary] = useState(false);

  const [addingSkill, setAddingSkill] = useState(false);
  const [newSkill, setNewSkill] = useState("");
  const [previewLicense, setPreviewLicense] = useState<LicenseItem | null>(
    null
  );
  const [preferences, setPreferences] =
    useState<PreferenceItem[]>(INITIAL_PREFERENCES);
  const [editingPref, setEditingPref] = useState<PreferenceItem | null>(null);
  const [prefInput, setPrefInput] = useState("");

  const handleAddSkill = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newSkill.trim();
    if (trimmed && !profile.skills.includes(trimmed)) {
      updateProfile((prev) => ({
        ...prev,
        skills: [...prev.skills, trimmed],
      }));
    }
    setNewSkill("");
    setAddingSkill(false);
  };

  return (
    <div className="min-h-screen bg-slate-50/50 text-slate-900">
      <Navbar />

      <main className="mx-auto max-w-6xl px-4 pt-28 pb-20 sm:px-6 lg:px-8">
        {/* Profile Header Card dengan border.jpg */}
        <section className="overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-[0_10px_34px_rgba(15,23,42,0.04)]">
          {/* Cover Banner */}
          <div className="relative h-36 w-full overflow-hidden bg-blue-600 sm:h-48">
            <Image
              src="/border2.jpg"
              alt="Banner profil Keriva"
              fill
              priority
              className="object-cover"
            />
          </div>

          {/* Info User */}
          <div className="px-6 pb-7 sm:px-8">
            <div className="relative flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              {/* Avatar */}
              <div className="-mt-12 flex h-24 w-24 items-center justify-center rounded-2xl border-4 border-white bg-blue-50 text-2xl font-bold text-blue-600 shadow-md sm:h-28 sm:w-28">
                <span className="font-display">RA</span>
              </div>

              <button
                type="button"
                aria-label="Edit profil utama"
                className="inline-flex w-fit cursor-pointer items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 transition-colors hover:border-blue-300 hover:text-blue-600"
              >
                <PencilIcon />
                <span>Edit Profil</span>
              </button>
            </div>

            <div className="mt-4">
              <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                {profile.personal.fullName}
              </h1>
              <p className="mt-1 text-sm font-medium text-blue-600">
                {profile.personal.headline}
              </p>

              <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-slate-500 sm:text-sm">
                <span className="inline-flex items-center gap-1.5">
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    className="h-4 w-4 text-slate-400"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
                    <circle cx="12" cy="10" r="3" />
                  </svg>
                  {profile.personal.location}
                </span>

                <span className="inline-flex items-center gap-1.5">
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    className="h-4 w-4 text-slate-400"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <rect x="2" y="4" width="20" height="16" rx="2" />
                    <path d="M22 7l-10 6L2 7" />
                  </svg>
                  {profile.personal.email}
                </span>

                <span className="inline-flex items-center gap-1.5 text-blue-600">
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
                    <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
                    <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
                  </svg>
                  {profile.personal.profileSlug}
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* Navigation Tabs */}
        <div className="mt-6 flex items-center gap-2 overflow-x-auto border-b border-slate-200 pb-px [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {[
            { key: "profil", label: "Profil" },
            { key: "preferensi", label: "Preferensi" },
            { key: "dokumen", label: "Dokumen" },
            { key: "visibilitas", label: "Visibilitas" },
          ].map((tab) => {
            const active = activeTab === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => setActiveTab(tab.key as TabKey)}
                className={`inline-flex cursor-pointer items-center gap-2 border-b-2 px-4 py-3 text-sm font-semibold whitespace-nowrap transition-colors ${
                  active
                    ? "border-blue-600 text-blue-600"
                    : "border-transparent text-slate-500 hover:text-slate-800"
                }`}
              >
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Main Content */}
        <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Kolom Kiri: Detail Profil */}
          <div
            className={`space-y-8 ${
              activeTab === "profil" ? "lg:col-span-8" : "lg:col-span-12"
            }`}
          >
            {activeTab === "profil" ? (
              <>
                {/* Ringkasan Pribadi */}
                <section>
                  <div className="flex items-center justify-between">
                    <h2 className="font-display text-xl font-bold text-slate-900">
                      Ringkasan Pribadi
                    </h2>
                    <button
                      type="button"
                      onClick={() => setEditingSummary((prev) => !prev)}
                      className="cursor-pointer text-xs font-semibold text-blue-600 hover:underline"
                    >
                      {editingSummary ? "Simpan" : "Edit"}
                    </button>
                  </div>

                  <div className="mt-3 rounded-2xl border border-slate-200/80 bg-white p-5">
                    {editingSummary ? (
                      <textarea
                        rows={3}
                        value={profile.summary}
                        onChange={(e) =>
                          updateProfile((prev) => ({
                            ...prev,
                            summary: e.target.value,
                          }))
                        }
                        className="w-full resize-none rounded-xl border border-blue-200 p-3 text-sm text-slate-700 focus:border-blue-500 focus:outline-none"
                      />
                    ) : (
                      <div className="flex items-start justify-between gap-4">
                        <p className="text-sm leading-relaxed text-slate-600">
                          {profile.summary}
                        </p>
                        <button
                          type="button"
                          onClick={() => setEditingSummary(true)}
                          aria-label="Edit ringkasan pribadi"
                          className="shrink-0 cursor-pointer text-slate-400 hover:text-blue-600"
                        >
                          <PencilIcon />
                        </button>
                      </div>
                    )}
                  </div>
                </section>

                {/* Riwayat Karier */}
                <section>
                  <div className="flex items-center justify-between">
                    <h2 className="font-display text-xl font-bold text-slate-900">
                      Riwayat Karier
                    </h2>
                    <button
                      type="button"
                      className="cursor-pointer text-sm font-semibold text-blue-600 hover:underline"
                    >
                      + Tambah
                    </button>
                  </div>

                  <div className="mt-3 space-y-3">
                    {profile.careers.map((career) => (
                      <div
                        key={career.id}
                        className="flex items-start justify-between gap-4 rounded-2xl border border-slate-200/80 bg-white p-5"
                      >
                        <div>
                          <h3 className="font-display text-base font-bold text-slate-900">
                            {career.role}
                          </h3>
                          <p className="mt-0.5 text-sm font-medium text-blue-600">
                            {career.company}
                          </p>
                          <p className="mt-1 text-xs text-slate-400">
                            {career.period}
                          </p>
                          <p className="mt-2.5 text-sm leading-relaxed text-slate-600">
                            {career.description}
                          </p>
                        </div>
                        <button
                          type="button"
                          aria-label={`Edit ${career.role}`}
                          className="shrink-0 cursor-pointer text-slate-400 hover:text-blue-600"
                        >
                          <PencilIcon />
                        </button>
                      </div>
                    ))}
                  </div>
                </section>

                {/* Pendidikan (Tambah & Edit tersimpan lokal + Autocomplete Universitas & Jurusan) */}
                <EducationManager />

                {/* Lisensi & Sertifikasi */}
                <section>
                  <div className="flex items-center justify-between">
                    <h2 className="font-display text-xl font-bold text-slate-900">
                      Lisensi &amp; Sertifikasi
                    </h2>
                    <button
                      type="button"
                      className="cursor-pointer text-sm font-semibold text-blue-600 hover:underline"
                    >
                      + Tambah
                    </button>
                  </div>

                  <div className="mt-3 space-y-3">
                    {profile.licenses.map((lic) => (
                      <div
                        key={lic.id}
                        className="flex items-start justify-between gap-4 rounded-2xl border border-slate-200/80 bg-white p-5"
                      >
                        <div className="flex items-start gap-4">
                          <button
                            type="button"
                            onClick={() => setPreviewLicense(lic)}
                            aria-label={`Lihat sertifikat ${lic.title}`}
                            className="group relative h-16 w-24 shrink-0 cursor-pointer overflow-hidden rounded-xl border border-slate-200 bg-slate-50 transition-all hover:border-blue-400 hover:shadow-md sm:h-20 sm:w-28"
                          >
                            <Image
                              src={lic.image}
                              alt={`Sertifikat ${lic.title}`}
                              fill
                              sizes="(max-width: 640px) 96px, 112px"
                              className="object-cover transition-transform duration-300 group-hover:scale-105"
                            />
                          </button>

                          <div>
                            <h3 className="font-display text-base font-bold text-slate-900">
                              {lic.title}
                            </h3>
                            <p className="mt-0.5 text-sm text-slate-600">
                              {lic.issuer}
                            </p>
                            <p className="mt-1 text-xs text-slate-400">
                              Diterbitkan {lic.year}
                            </p>
                          </div>
                        </div>
                        <button
                          type="button"
                          aria-label={`Edit ${lic.title}`}
                          className="shrink-0 cursor-pointer text-slate-400 hover:text-blue-600"
                        >
                          <PencilIcon />
                        </button>
                      </div>
                    ))}
                  </div>

                  <button
                    type="button"
                    className="mt-3 inline-flex cursor-pointer items-center gap-2 rounded-xl border border-blue-200 bg-white px-4 py-2.5 text-xs font-semibold text-blue-600 transition-colors hover:bg-blue-50"
                  >
                    Tambah lisensi atau sertifikasi
                  </button>
                </section>

                {/* Keahlian */}
                <section>
                  <div className="flex items-center justify-between">
                    <h2 className="font-display text-xl font-bold text-slate-900">
                      Keahlian
                    </h2>
                    <button
                      type="button"
                      onClick={() => setAddingSkill((prev) => !prev)}
                      className="cursor-pointer text-sm font-semibold text-blue-600 hover:underline"
                    >
                      {addingSkill ? "Batal" : "+ Tambah"}
                    </button>
                  </div>

                  <div className="mt-3 rounded-2xl border border-slate-200/80 bg-white p-5">
                    <div className="flex flex-wrap gap-2">
                      {profile.skills.map((skill) => (
                        <span
                          key={skill}
                          className="inline-flex items-center gap-1.5 rounded-full border border-blue-100 bg-blue-50/70 px-3.5 py-1.5 text-xs font-medium text-slate-700"
                        >
                          {skill}
                          <button
                            type="button"
                            onClick={() =>
                              updateProfile((prev) => ({
                                ...prev,
                                skills: prev.skills.filter(
                                  (item) => item !== skill
                                ),
                              }))
                            }
                            aria-label={`Hapus keahlian ${skill}`}
                            className="cursor-pointer text-slate-400 hover:text-blue-600"
                          >
                            ×
                          </button>
                        </span>
                      ))}
                    </div>

                    {addingSkill && (
                      <form
                        onSubmit={handleAddSkill}
                        className="mt-4 flex items-center gap-2"
                      >
                        <input
                          type="text"
                          value={newSkill}
                          onChange={(e) => setNewSkill(e.target.value)}
                          placeholder="Tambahkan keahlian baru..."
                          className="flex-1 rounded-full border border-slate-200 px-4 py-2 text-xs text-slate-900 focus:border-blue-500 focus:outline-none"
                        />
                        <button
                          type="submit"
                          className="cursor-pointer rounded-full bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700"
                        >
                          Simpan
                        </button>
                      </form>
                    )}
                  </div>
                </section>

                {/* Bahasa */}
                <section>
                  <div className="flex items-center justify-between">
                    <h2 className="font-display text-xl font-bold text-slate-900">
                      Bahasa
                    </h2>
                    <button
                      type="button"
                      className="cursor-pointer text-sm font-semibold text-blue-600 hover:underline"
                    >
                      + Tambah
                    </button>
                  </div>

                  <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
                    {profile.languages.map((lang) => (
                      <div
                        key={lang.name}
                        className="flex items-center justify-between rounded-2xl border border-slate-200/80 bg-white px-5 py-4"
                      >
                        <div>
                          <p className="font-display text-sm font-bold text-slate-900">
                            {lang.name}
                          </p>
                          <p className="text-xs text-slate-500">{lang.level}</p>
                        </div>
                        <button
                          type="button"
                          aria-label={`Edit ${lang.name}`}
                          className="cursor-pointer text-slate-400 hover:text-blue-600"
                        >
                          <PencilIcon />
                        </button>
                      </div>
                    ))}
                  </div>
                </section>

                {/* Portofolio & Proyek */}
                <section>
                  <div className="flex items-center justify-between">
                    <h2 className="font-display text-xl font-bold text-slate-900">
                      Portofolio &amp; Proyek
                    </h2>
                    <button
                      type="button"
                      className="cursor-pointer text-sm font-semibold text-blue-600 hover:underline"
                    >
                      + Tambah
                    </button>
                  </div>

                  <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
                    {PORTFOLIO_PROJECTS.map((project) => (
                      <div
                        key={project.title}
                        className="rounded-2xl border border-slate-200/80 bg-white p-5"
                      >
                        <h3 className="font-display text-sm font-bold text-slate-900">
                          {project.title}
                        </h3>
                        <p className="mt-1 text-[11px] font-semibold text-blue-600">
                          {project.stack}
                        </p>
                        <p className="mt-2 text-xs leading-relaxed text-slate-500">
                          {project.summary}
                        </p>
                      </div>
                    ))}
                  </div>
                </section>
              </>
            ) : activeTab === "preferensi" ? (
              <section>
                <h2 className="font-display text-xl font-bold text-slate-900">
                  Preferensi kerja
                </h2>

                <div className="mt-4 divide-y divide-slate-100 rounded-2xl border border-slate-200/80 bg-white">
                  {preferences.map((pref) => (
                    <div
                      key={pref.id}
                      className="flex items-start justify-between gap-4 px-6 py-5"
                    >
                      <div>
                        <div className="flex items-center gap-2.5">
                          <h3 className="font-display text-sm font-bold text-slate-900 sm:text-base">
                            {pref.label}
                          </h3>
                          {pref.isNew && (
                            <span className="rounded-md bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-700">
                              Baru
                            </span>
                          )}
                        </div>
                        {pref.sublabel && (
                          <p className="mt-1 text-xs font-medium text-slate-700">
                            {pref.sublabel}
                          </p>
                        )}
                        <p
                          className={`mt-1 text-sm ${
                            pref.isSet ? "text-slate-600" : "text-slate-400"
                          }`}
                        >
                          {pref.value}
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() => {
                          setEditingPref(pref);
                          setPrefInput(pref.isSet ? pref.value : "");
                        }}
                        aria-label={`Ubah ${pref.label}`}
                        className="mt-0.5 shrink-0 cursor-pointer rounded-full p-1.5 text-slate-500 transition-colors hover:bg-blue-50 hover:text-blue-600"
                      >
                        {pref.isSet ? (
                          <PencilIcon />
                        ) : (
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
                            <line x1="12" y1="5" x2="12" y2="19" />
                            <line x1="5" y1="12" x2="19" y2="12" />
                          </svg>
                        )}
                      </button>
                    </div>
                  ))}
                </div>
              </section>
            ) : activeTab === "dokumen" ? (
              <div className="space-y-10">
                {/* Bagian CV */}
                <section>
                  <div className="flex items-center justify-between">
                    <div>
                      <h2 className="font-display text-xl font-bold text-slate-900">
                        CV
                      </h2>
                      <p className="mt-1 text-sm text-slate-500">
                        CV utamamu{" "}
                        <span className="underline decoration-slate-300 underline-offset-4">
                          bisa dilihat perusahaan
                        </span>
                        .
                      </p>
                    </div>
                    <button
                      type="button"
                      className="cursor-pointer text-sm font-semibold text-blue-600 hover:underline"
                    >
                      + Tambah
                    </button>
                  </div>

                  {/* Daftar File CV */}
                  <div className="mt-4 space-y-3">
                    {profile.documents.map((doc) => (
                      <div
                        key={doc.id}
                        className="flex items-center justify-between gap-4 rounded-2xl border border-slate-200/80 bg-white px-6 py-5"
                      >
                        <div className="flex items-start gap-3.5">
                          <div className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                            <svg
                              viewBox="0 0 24 24"
                              fill="none"
                              className="h-5 w-5"
                              stroke="currentColor"
                              strokeWidth="1.9"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              aria-hidden="true"
                            >
                              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                              <polyline points="14 2 14 8 20 8" />
                              <line x1="16" y1="13" x2="8" y2="13" />
                              <line x1="16" y1="17" x2="8" y2="17" />
                            </svg>
                          </div>

                          <div>
                            <div className="flex flex-wrap items-center gap-2">
                              {doc.isDefault && (
                                <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-600">
                                  Default
                                </span>
                              )}
                              {doc.isAts && (
                                <span className="rounded-md bg-blue-50 px-2 py-0.5 text-[11px] font-semibold text-blue-700">
                                  ATS-Ready
                                </span>
                              )}
                            </div>
                            <p className="font-display mt-1.5 text-base font-bold text-slate-900">
                              {doc.fileName}
                            </p>
                            <p className="mt-0.5 text-xs text-slate-400">
                              {doc.uploadedAt}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-2">
                          {!doc.isDefault && (
                            <button
                              type="button"
                              onClick={() =>
                                updateProfile((prev) => ({
                                  ...prev,
                                  documents: prev.documents.map((item) => ({
                                    ...item,
                                    isDefault: item.id === doc.id,
                                  })),
                                }))
                              }
                              className="cursor-pointer rounded-full border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-600 hover:border-blue-300 hover:text-blue-600"
                            >
                              Jadikan Default
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Card Generate CV ATS Otomatis */}
                  <div className="mt-4 flex flex-col items-start justify-between gap-4 rounded-2xl border border-blue-100 bg-white p-6 shadow-[0_8px_24px_rgba(37,99,235,0.05)] sm:flex-row sm:items-center">
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="font-display text-base font-bold text-slate-900">
                          Generate CV ATS baru dari Profil Keriva Anda
                        </h3>
                        <span className="rounded-md bg-blue-50 px-2 py-0.5 text-[11px] font-semibold text-blue-600">
                          AI CV Agent
                        </span>
                      </div>
                      <p className="mt-1 text-xs leading-relaxed text-slate-500 sm:text-sm">
                        Otomatis susun dan sesuaikan CV berstandar ATS
                        berdasarkan posisi serta perusahaan yang ingin kamu
                        lamar.
                      </p>
                    </div>

                    <Link
                      href="/buat-cv"
                      className="inline-flex shrink-0 items-center gap-2.5 rounded-xl bg-blue-600 px-5 py-2.5 text-xs font-semibold text-white shadow-sm shadow-blue-600/20 transition-colors hover:bg-blue-700 sm:text-sm"
                    >
                      <svg
                        viewBox="0 0 24 24"
                        fill="none"
                        className="h-4 w-4"
                        aria-hidden="true"
                      >
                        <path
                          d="M13 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7"
                          stroke="currentColor"
                          strokeWidth="1.9"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                        <path
                          d="M9 12h5M9 16h3"
                          stroke="currentColor"
                          strokeWidth="1.9"
                          strokeLinecap="round"
                        />
                        <path
                          d="M18.5 2.5l.85 2.15 2.15.85-2.15.85-.85 2.15-.85-2.15-2.15-.85 2.15-.85.85-2.15z"
                          fill="currentColor"
                        />
                      </svg>
                      <span>Generate CV ATS</span>
                    </Link>
                  </div>
                </section>

                {/* Bagian Referensi */}
                <section>
                  <h2 className="font-display text-xl font-bold text-slate-900">
                    Referensi
                  </h2>
                  <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-500">
                    Lamaranmu akan lebih kuat dengan referensi. Tambahkan
                    referensi ke profilmu, lalu sertakan saat kamu melamar agar
                    perusahaan lebih yakin dengan keahlian dan pengalamanmu.
                  </p>
                  <button
                    type="button"
                    className="mt-4 inline-flex cursor-pointer items-center gap-2 rounded-xl border border-blue-200 bg-white px-4 py-2.5 text-xs font-semibold text-blue-600 transition-colors hover:bg-blue-50 sm:text-sm"
                  >
                    <span>Pilih pemberi referensi</span>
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
                      <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
                      <polyline points="15 3 21 3 21 9" />
                      <line x1="10" y1="14" x2="21" y2="3" />
                    </svg>
                  </button>
                </section>
              </div>
            ) : (
              <div className="rounded-3xl border border-slate-200/80 bg-white p-8 text-center">
                <p className="font-display text-lg font-bold text-slate-900 capitalize">
                  Tab {activeTab}
                </p>
                <p className="mt-2 text-sm text-slate-500">
                  Pengaturan {activeTab} akan terhubung otomatis saat integrasi
                  backend selesai.
                </p>
              </div>
            )}
          </div>

          {/* Kolom Kanan: Sidebar Ringkasan & Kekuatan Profil (hanya di tab Profil) */}
          {activeTab === "profil" && (
            <aside className="space-y-5 lg:col-span-4">
            {/* Aktivitas Profil */}
            <div className="rounded-2xl border border-slate-200/80 bg-white p-5">
              <div className="flex items-center justify-between">
                <h3 className="font-display text-sm font-bold text-slate-900">
                  Aktivitas profil
                </h3>
                <span className="text-slate-400">→</span>
              </div>
              <div className="mt-4 grid grid-cols-2 gap-4">
                <div>
                  <p className="font-display text-2xl font-bold text-slate-900">
                    18
                  </p>
                  <p className="mt-0.5 text-xs text-slate-500">
                    Penampilan di pencarian
                  </p>
                </div>
                <div>
                  <p className="font-display text-2xl font-bold text-slate-900">
                    42
                  </p>
                  <p className="mt-0.5 text-xs text-slate-500">
                    Tampilan profil
                  </p>
                </div>
              </div>
            </div>

            {/* Visibilitas Profil */}
            <div className="rounded-2xl border border-slate-200/80 bg-white p-5">
              <div className="flex items-center justify-between">
                <h3 className="font-display text-sm font-bold text-slate-900">
                  Visibilitas profil
                </h3>
                <button
                  type="button"
                  onClick={() => setIsPublic((prev) => !prev)}
                  className="cursor-pointer text-xs font-semibold text-blue-600 hover:underline"
                >
                  Ubah
                </button>
              </div>
              <p className="mt-2 text-xs text-slate-500">
                Profilmu berstatus{" "}
                <strong className="text-slate-900">
                  {isPublic ? "Publik" : "Privat"}
                </strong>
              </p>
            </div>

            {/* Kekuatan Profil & AI CV Agent */}
            <div className="rounded-2xl border border-blue-100 bg-white p-5 shadow-[0_8px_24px_rgba(37,99,235,0.05)]">
              <div className="flex items-start justify-between gap-3">
                <div className="flex-1">
                  <h3 className="font-display text-sm font-bold text-slate-900">
                    Kekuatan profil
                  </h3>
                  <p className="mt-0.5 text-xs font-semibold text-blue-600">
                    85% Lengkap
                  </p>
                  <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-blue-100">
                    <div className="h-full w-[85%] rounded-full bg-blue-600" />
                  </div>
                </div>
                <Image
                  src="/AssetLogoProfile.png"
                  alt="Kekuatan profil Keriva"
                  width={48}
                  height={48}
                  className="h-12 w-12 shrink-0 object-contain"
                />
              </div>

              <p className="mt-3 text-xs leading-relaxed text-slate-500">
                Lengkapi proyek dan sertifikasi agar AI Talent Matching lebih
                mudah merekomendasikanmu ke industri.
              </p>

              <Link
                href="/cari-lowongan"
                className="mt-4 flex w-full items-center justify-center rounded-full bg-blue-600 px-4 py-2.5 text-xs font-semibold text-white shadow-sm shadow-blue-600/20 transition-colors hover:bg-blue-700"
              >
                Cari Lowongan yang Cocok
              </Link>
            </div>
            </aside>
          )}
        </div>
      </main>

      <Footer />

      {/* Jendela Melayang Preview Sertifikat */}
      {previewLicense && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="cert-modal-title"
          onClick={() => setPreviewLicense(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-sm"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-3xl overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-[0_24px_64px_rgba(15,23,42,0.3)]"
          >
            <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
              <div>
                <h3
                  id="cert-modal-title"
                  className="font-display text-base font-bold text-slate-900 sm:text-lg"
                >
                  {previewLicense.title}
                </h3>
                <p className="text-xs text-slate-500">
                  {previewLicense.issuer} · Diterbitkan {previewLicense.year}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setPreviewLicense(null)}
                aria-label="Tutup preview sertifikat"
                className="cursor-pointer rounded-full p-1.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700"
              >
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
                  <line x1="18" y1="6" x2="6" y2="18" />
                  <line x1="6" y1="6" x2="18" y2="18" />
                </svg>
              </button>
            </div>

            <div className="bg-slate-50 p-4 sm:p-6">
              <div className="relative mx-auto aspect-[4/3] w-full overflow-hidden rounded-2xl border border-slate-200 bg-white">
                <Image
                  src={previewLicense.image}
                  alt={`Preview ${previewLicense.title}`}
                  fill
                  className="object-contain"
                />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Jendela Melayang Edit Preferensi Kerja */}
      {editingPref && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="pref-modal-title"
          onClick={() => setEditingPref(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-4 backdrop-blur-sm"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-6 shadow-[0_24px_60px_rgba(15,23,42,0.22)]"
          >
            <div className="flex items-center justify-between">
              <h3
                id="pref-modal-title"
                className="font-display text-base font-bold text-slate-900"
              >
                {editingPref.label}
              </h3>
              <button
                type="button"
                onClick={() => setEditingPref(null)}
                aria-label="Tutup"
                className="cursor-pointer rounded-full p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                ×
              </button>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                const val = prefInput.trim();
                setPreferences((prev) =>
                  prev.map((item) =>
                    item.id === editingPref.id
                      ? {
                          ...item,
                          value: val || "Tidak ditentukan",
                          isSet: Boolean(val),
                        }
                      : item
                  )
                );
                setEditingPref(null);
              }}
              className="mt-4 space-y-4"
            >
              <input
                type="text"
                value={prefInput}
                onChange={(e) => setPrefInput(e.target.value)}
                placeholder={`Masukkan ${editingPref.label.toLowerCase()}...`}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-500 focus:outline-none"
              />
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setEditingPref(null)}
                  className="cursor-pointer rounded-full border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="cursor-pointer rounded-full bg-blue-600 px-5 py-2 text-xs font-semibold text-white hover:bg-blue-700"
                >
                  Simpan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

function PencilIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      className="h-4 w-4"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M12 20h9" />
      <path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z" />
    </svg>
  );
}
