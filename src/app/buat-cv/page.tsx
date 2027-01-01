"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { EducationManager } from "@/components/EducationManager";
import { AtsCvPreview } from "@/components/AtsCvPreview";
import { KerivaLoader } from "@/components/KerivaLoader";
import { Navbar } from "@/components/Navbar";
import { useProfileStore, type CvTailored } from "@/lib/profileStore";

/**
 * Halaman Pembuat CV ATS Step-by-Step (`/buat-cv`)
 * -------------------------------------------------
 * - Membaca seluruh data awal langsung dari profil pengguna (`useProfileStore`).
 * - Setiap penambahan data (riwayat karier, pendidikan, lisensi, keahlian,
 *   bahasa, ringkasan pribadi) langsung tersimpan ke backend sehingga otomatis
 *   tampil di `/profil`.
 * - Posisi & perusahaan tujuan diisi di awal halaman, lalu AI CV Agent
 *   menyesuaikan ringkasan, keahlian, lisensi, dan 3 proyek terbaik.
 * - Bagian CV ATS digenerate di backend (PDF via pdf-lib), disimpan ke S3,
 *   lalu tautannya dicatat di profil sehingga bisa diunduh dari `/profil`. */

const STEPS = [
  { id: 0, label: "Informasi pribadi" },
  { id: 1, label: "Riwayat karier" },
  { id: 2, label: "Pendidikan" },
  { id: 3, label: "Lisensi" },
  { id: 4, label: "Keahlian" },
  { id: 5, label: "Bahasa" },
  { id: 6, label: "Ringkasan pribadi" },
  { id: 7, label: "Selesai" },
] as const;

export default function BuatCvPage() {
  const router = useRouter();
  const {
    profile,
    status,
    updateProfile,
    createItem,
    updateItem,
    deleteItem,
    generateAtsCv,
  } = useProfileStore();
  const [currentStep, setCurrentStep] = useState(0);

  // Step 0: Informasi Pribadi
  const [editingPersonal, setEditingPersonal] = useState(false);
  const [personalDraft, setPersonalDraft] = useState({
    fullName: "",
    phone: "",
    location: "",
  });

  // Step 1: Riwayat Karier
  const [addingCareer, setAddingCareer] = useState(false);
  const [careerRole, setCareerRole] = useState("");
  const [careerCompany, setCareerCompany] = useState("");
  const [careerPeriod, setCareerPeriod] = useState("");
  const [careerDesc, setCareerDesc] = useState("");

  // Step 3: Lisensi
  const [addingLicense, setAddingLicense] = useState(false);
  const [licenseTitle, setLicenseTitle] = useState("");
  const [licenseIssuer, setLicenseIssuer] = useState("");
  const [licenseYear, setLicenseYear] = useState("");

  // Step 4: Keahlian
  const [newSkill, setNewSkill] = useState("");

  // Step 5: Bahasa
  const [addingLang, setAddingLang] = useState(false);
  const [langName, setLangName] = useState("");
  const [langLevel, setLangLevel] = useState("Profesional");

  // Step 6: Ringkasan Pribadi
  const [summaryDraft, setSummaryDraft] = useState("");

  // Tujuan CV (dipakai AI untuk menyesuaikan isi CV) — diisi di awal halaman.
  const [targetRole, setTargetRole] = useState("");
  const [targetCompany, setTargetCompany] = useState("");

  // Step 7: Selesai / Generate CV ATS
  const [generatedFileName, setGeneratedFileName] = useState<string | null>(
    null
  );
  const [tailored, setTailored] = useState<CvTailored | null>(null);
  const [showPreview, setShowPreview] = useState(false);

  // Status proses & error untuk tiap aksi.
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (status === "loading") {
    return (
      <div className="min-h-screen bg-slate-50/50 text-slate-900">
        <Navbar />
        <main className="mx-auto flex max-w-6xl items-center justify-center px-4 pt-40 pb-20">
          <KerivaLoader label="Memuat profil..." />
        </main>
      </div>
    );
  }

  if (status !== "authenticated" || !profile) {
    return (
      <div className="min-h-screen bg-slate-50/50 text-slate-900">
        <Navbar />
        <main className="mx-auto flex max-w-3xl flex-col items-center justify-center px-4 pt-40 pb-20 text-center">
          <h1 className="font-display text-2xl font-bold text-slate-900">
            Masuk untuk membuat CV ATS
          </h1>
          <p className="mt-2 max-w-md text-sm text-slate-500">
            Kamu perlu masuk terlebih dahulu agar data profilmu bisa dipakai
            untuk menyusun CV.
          </p>
          <Link
            href="/login"
            className="mt-6 inline-flex items-center rounded-full bg-blue-600 px-6 py-3 text-sm font-semibold text-white shadow-sm shadow-blue-600/20 transition-colors hover:bg-blue-700"
          >
            Masuk / Daftar
          </Link>
        </main>
      </div>
    );
  }

  const isStepCompleted = (stepId: number) => {
    switch (stepId) {
      case 0:
        return Boolean(
          profile.personal.fullName &&
            profile.personal.email &&
            profile.personal.phone
        );
      case 1:
        return profile.careers.length > 0;
      case 2:
        return true;
      case 3:
        return profile.certifications.length > 0;
      case 4:
        return profile.skills.length > 0;
      case 5:
        return profile.languages.length > 0;
      case 6:
        return Boolean(profile.summary.trim());
      case 7:
        return Boolean(generatedFileName);
      default:
        return false;
    }
  };

  const startEditingPersonal = () => {
    setPersonalDraft({
      fullName: profile.personal.fullName,
      phone: profile.personal.phone,
      location: profile.personal.location,
    });
    setEditingPersonal(true);
  };

  const savePersonal = async () => {
    setBusy(true);
    setError(null);
    const message = await updateProfile({
      fullName: personalDraft.fullName,
      phone: personalDraft.phone,
      location: personalDraft.location,
    });
    setBusy(false);
    if (message) {
      setError(message);
      return;
    }
    setEditingPersonal(false);
  };

  const handleAddCareer = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!careerRole.trim() || !careerCompany.trim()) return;
    setBusy(true);
    setError(null);
    const message = await createItem("careers", {
      role: careerRole.trim(),
      company: careerCompany.trim(),
      period: careerPeriod.trim() || "Saat ini",
      description: careerDesc.trim(),
    });
    setBusy(false);
    if (message) {
      setError(message);
      return;
    }
    setCareerRole("");
    setCareerCompany("");
    setCareerPeriod("");
    setCareerDesc("");
    setAddingCareer(false);
  };

  const handleAddLicense = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!licenseTitle.trim()) return;
    setBusy(true);
    setError(null);
    const message = await createItem("certifications", {
      title: licenseTitle.trim(),
      issuer: licenseIssuer.trim(),
      year: licenseYear.trim(),
    });
    setBusy(false);
    if (message) {
      setError(message);
      return;
    }
    setLicenseTitle("");
    setLicenseIssuer("");
    setLicenseYear("");
    setAddingLicense(false);
  };

  const handleAddSkill = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newSkill.trim();
    if (!trimmed) return;
    setBusy(true);
    setError(null);
    const message = await createItem("skills", { name: trimmed });
    setBusy(false);
    if (message) {
      setError(message);
      return;
    }
    setNewSkill("");
  };

  const handleDeleteSkill = async (id: string) => {
    setError(null);
    const message = await deleteItem("skills", id);
    if (message) setError(message);
  };

  const handleAddLanguage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!langName.trim()) return;
    setBusy(true);
    setError(null);
    const message = await createItem("languages", {
      name: langName.trim(),
      level: langLevel,
    });
    setBusy(false);
    if (message) {
      setError(message);
      return;
    }
    setLangName("");
    setAddingLang(false);
  };

  const handleSaveSummary = async () => {
    setBusy(true);
    setError(null);
    const message = await updateProfile({ summary: summaryDraft });
    setBusy(false);
    if (message) setError(message);
  };

  const handleGenerateAtsCv = async () => {
    if (busy) return;
    if (!targetRole.trim()) {
      setError("Isi Posisi Tujuan di bagian atas halaman terlebih dahulu.");
      return;
    }
    setBusy(true);
    setError(null);
    const result = await generateAtsCv({
      targetRole: targetRole.trim(),
      targetCompany: targetCompany.trim(),
    });
    setBusy(false);
    if (result.error) {
      setError(result.error);
      return;
    }
    setTailored(result.tailored);
    setGeneratedFileName(result.fileName);
  };

  return (
    <div className="min-h-screen bg-slate-50/50 text-slate-900 print:bg-white">
      <div className="print:hidden">
        <Navbar />
      </div>

      <main className="pt-24 pb-20 print:pt-0 print:pb-0">
        {/* Top Stepper Header */}
        <section className="border-b border-slate-200/80 bg-white print:hidden">
          <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                Buat CV ATS dari Profil Keriva Anda
              </h1>
              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => setShowPreview((prev) => !prev)}
                  className={`cursor-pointer rounded-full border px-4 py-2 text-xs font-semibold transition-colors ${
                    showPreview
                      ? "border-slate-900 bg-slate-900 text-white"
                      : "border-blue-200 bg-blue-50 text-blue-700 hover:bg-blue-100"
                  }`}
                >
                  {showPreview
                    ? "Tutup Preview CV ATS"
                    : "Preview Template ATS"}
                </button>
                <Link
                  href="/profil"
                  className="text-sm font-semibold text-blue-600 underline decoration-blue-200 underline-offset-4 hover:text-blue-700"
                >
                  Kembali ke profil
                </Link>
              </div>
            </div>

            {/* Tujuan CV — diisi di awal, dipakai AI CV Agent untuk menyesuaikan isi CV */}
            <div className="mt-6 rounded-2xl border border-blue-100 bg-blue-50/50 p-5 sm:p-6">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="font-display text-base font-bold text-slate-900">
                  Tujuan CV
                </h2>
                <span className="rounded-full bg-blue-100 px-2.5 py-0.5 text-[11px] font-bold text-blue-700">
                  AI CV Agent
                </span>
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                Tentukan posisi & perusahaan tujuan lebih dulu. AI akan
                menyesuaikan ringkasan, memilih keahlian serta lisensi yang
                sejalan, dan menampilkan 3 proyek terbaik yang paling relevan.
              </p>
              <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="target-role"
                    className="mb-1.5 block text-xs font-semibold text-slate-700"
                  >
                    Posisi Tujuan{" "}
                    <span className="text-red-500" aria-hidden="true">
                      *
                    </span>
                  </label>
                  <input
                    id="target-role"
                    type="text"
                    value={targetRole}
                    onChange={(e) => setTargetRole(e.target.value)}
                    placeholder="Contoh: Frontend Developer"
                    className="w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-400 focus:ring-2 focus:ring-blue-100 focus:outline-none"
                  />
                </div>
                <div>
                  <label
                    htmlFor="target-company"
                    className="mb-1.5 block text-xs font-semibold text-slate-700"
                  >
                    Perusahaan Tujuan
                  </label>
                  <input
                    id="target-company"
                    type="text"
                    value={targetCompany}
                    onChange={(e) => setTargetCompany(e.target.value)}
                    placeholder="Contoh: PT Wowrack Indonesia"
                    className="w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-400 focus:ring-2 focus:ring-blue-100 focus:outline-none"
                  />
                </div>
              </div>
            </div>

            {/* 8-Step Horizontal Stepper */}
            <nav
              aria-label="Tahapan pembuatan CV ATS"
              className="mt-8 grid grid-cols-4 gap-y-5 overflow-x-auto sm:grid-cols-8"
            >
              {STEPS.map((step, index) => {
                const isActive = currentStep === step.id;
                const completed = isStepCompleted(step.id);

                return (
                  <button
                    key={step.id}
                    type="button"
                    onClick={() => setCurrentStep(step.id)}
                    className="group relative flex cursor-pointer flex-col items-start text-left focus:outline-none"
                  >
                    <div className="flex w-full items-center">
                      <span
                        className={`relative z-10 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 transition-all ${
                          isActive
                            ? "border-blue-600 bg-white ring-4 ring-blue-100"
                            : completed
                              ? "border-blue-600 bg-blue-600 text-white"
                              : "border-slate-300 bg-white text-transparent group-hover:border-blue-300"
                        }`}
                      >
                        {isActive ? (
                          <span className="h-2.5 w-2.5 rounded-full bg-blue-600" />
                        ) : completed ? (
                          <svg
                            viewBox="0 0 24 24"
                            fill="none"
                            className="h-3.5 w-3.5"
                            stroke="currentColor"
                            strokeWidth="3"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            aria-hidden="true"
                          >
                            <polyline points="20 6 9 17 4 12" />
                          </svg>
                        ) : null}
                      </span>

                      {index < STEPS.length - 1 && (
                        <span className="mx-2 hidden h-0.5 flex-1 border-t-2 border-dotted border-slate-200 sm:block" />
                      )}
                    </div>

                    <span
                      className={`mt-2.5 pr-2 text-xs leading-snug transition-colors ${
                        isActive
                          ? "font-bold text-slate-900"
                          : "font-medium text-slate-500 group-hover:text-slate-800"
                      }`}
                    >
                      {step.label}
                    </span>
                  </button>
                );
              })}
            </nav>
          </div>
        </section>

        {/* Preview Template Standar ATS (A4) */}
        {showPreview && (
          <section className="mx-auto mt-8 max-w-5xl px-4 sm:px-6 lg:px-8 print:mt-0 print:max-w-none print:px-0">
            <AtsCvPreview
              profile={profile}
              targetRole={targetRole}
              targetCompany={targetCompany}
            />
          </section>
        )}

        {/* Active Step Content */}
        <section
          className={`mx-auto mt-10 max-w-4xl px-4 sm:px-6 lg:px-8 ${
            currentStep === 7 && generatedFileName && !showPreview
              ? "print:mt-0 print:max-w-none print:px-0"
              : "print:hidden"
          }`}
        >
          <div className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-[0_10px_34px_rgba(15,23,42,0.04)] sm:p-8 print:rounded-none print:border-0 print:bg-transparent print:p-0 print:shadow-none">
            {/* STEP 0: Informasi Pribadi */}
            {currentStep === 0 && (
              <div>
                <h2 className="font-display text-2xl font-bold text-slate-900">
                  Informasi pribadi
                </h2>

                {editingPersonal ? (
                  <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                        Nama Lengkap
                      </label>
                      <input
                        type="text"
                        value={personalDraft.fullName}
                        onChange={(e) =>
                          setPersonalDraft((prev) => ({
                            ...prev,
                            fullName: e.target.value,
                          }))
                        }
                        className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-blue-500 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                        Nomor Telepon
                      </label>
                      <input
                        type="text"
                        value={personalDraft.phone}
                        onChange={(e) =>
                          setPersonalDraft((prev) => ({
                            ...prev,
                            phone: e.target.value,
                          }))
                        }
                        className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-blue-500 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                        Tinggal di
                      </label>
                      <input
                        type="text"
                        value={personalDraft.location}
                        onChange={(e) =>
                          setPersonalDraft((prev) => ({
                            ...prev,
                            location: e.target.value,
                          }))
                        }
                        className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-blue-500 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                        Email
                      </label>
                      <input
                        type="email"
                        value={profile.personal.email}
                        readOnly
                        className="w-full cursor-not-allowed rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-500 focus:outline-none"
                      />
                    </div>
                  </div>
                ) : (
                  <dl className="mt-6 grid max-w-lg grid-cols-1 gap-y-4 text-sm sm:grid-cols-2">
                    <dt className="text-slate-500">Nama</dt>
                    <dd className="font-medium text-slate-900">
                      {profile.personal.fullName || (
                        <span className="text-slate-400">Belum diisi</span>
                      )}
                    </dd>

                    <dt className="text-slate-500">Nomor telepon</dt>
                    <dd className="font-medium text-slate-900">
                      {profile.personal.phone || (
                        <span className="text-slate-400">Belum diisi</span>
                      )}
                    </dd>

                    <dt className="text-slate-500">Tinggal di</dt>
                    <dd className="font-medium text-slate-900">
                      {profile.personal.location || (
                        <span className="text-slate-400">Belum diisi</span>
                      )}
                    </dd>

                    <dt className="text-slate-500">Email</dt>
                    <dd className="font-medium text-slate-900">
                      {profile.personal.email}
                    </dd>
                  </dl>
                )}

                {error && (
                  <p className="mt-5 rounded-xl bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-600">
                    {error}
                  </p>
                )}

                <div className="mt-7 flex flex-col items-start gap-3">
                  {editingPersonal ? (
                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        onClick={savePersonal}
                        disabled={busy}
                        className="cursor-pointer rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-700 disabled:opacity-60"
                      >
                        {busy ? "Menyimpan..." : "Simpan info pribadi"}
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingPersonal(false)}
                        className="cursor-pointer rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-semibold text-slate-600 transition-colors hover:bg-slate-50"
                      >
                        Batal
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={startEditingPersonal}
                      className="cursor-pointer rounded-xl border border-blue-600 px-5 py-2.5 text-sm font-semibold text-blue-600 transition-colors hover:bg-blue-50"
                    >
                      Ubah info pribadi
                    </button>
                  )}
                </div>
              </div>
            )}

            {/* STEP 1: Riwayat Karier */}
            {currentStep === 1 && (
              <div>
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="font-display text-2xl font-bold text-slate-900">
                      Riwayat karier
                    </h2>
                    <p className="mt-1 text-xs text-slate-500">
                      Data yang ditambahkan di sini otomatis tersimpan ke
                      profilmu.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setAddingCareer((prev) => !prev)}
                    className="cursor-pointer text-sm font-semibold text-blue-600 hover:underline"
                  >
                    {addingCareer ? "Batal" : "+ Tambah"}
                  </button>
                </div>

                {addingCareer && (
                  <form
                    onSubmit={handleAddCareer}
                    className="mt-5 space-y-3 rounded-2xl border border-blue-100 bg-blue-50/30 p-5"
                  >
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <input
                        type="text"
                        required
                        value={careerRole}
                        onChange={(e) => setCareerRole(e.target.value)}
                        placeholder="Posisi (contoh: Frontend Developer)"
                        className="rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm focus:border-blue-500 focus:outline-none"
                      />
                      <input
                        type="text"
                        required
                        value={careerCompany}
                        onChange={(e) => setCareerCompany(e.target.value)}
                        placeholder="Perusahaan"
                        className="rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm focus:border-blue-500 focus:outline-none"
                      />
                    </div>
                    <input
                      type="text"
                      value={careerPeriod}
                      onChange={(e) => setCareerPeriod(e.target.value)}
                      placeholder="Periode (contoh: Jan 2024 – Sekarang)"
                      className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm focus:border-blue-500 focus:outline-none"
                    />
                    <textarea
                      rows={2}
                      value={careerDesc}
                      onChange={(e) => setCareerDesc(e.target.value)}
                      placeholder="Deskripsi singkat tanggung jawab..."
                      className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm focus:border-blue-500 focus:outline-none"
                    />
                    <button
                      type="submit"
                      disabled={busy}
                      className="cursor-pointer rounded-full bg-blue-600 px-5 py-2 text-xs font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
                    >
                      {busy ? "Menyimpan..." : "Simpan Riwayat Karier"}
                    </button>
                  </form>
                )}

                <div className="mt-5 space-y-3">
                  {profile.careers.map((career) => (
                    <div
                      key={career.id}
                      className="rounded-2xl border border-slate-200/80 p-5"
                    >
                      <h3 className="font-display text-base font-bold text-slate-900">
                        {career.role}
                      </h3>
                      <p className="text-sm font-medium text-blue-600">
                        {career.company}
                      </p>
                      {career.period && (
                        <p className="mt-0.5 text-xs text-slate-400">
                          {career.period}
                        </p>
                      )}
                      {career.description && (
                        <p className="mt-2 text-sm text-slate-600">
                          {career.description}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* STEP 2: Pendidikan */}
            {currentStep === 2 && (
              <div>
                <p className="mb-4 text-xs text-slate-500">
                  Data pendidikan di bawah ini terhubung langsung dengan
                  profilmu.
                </p>
                <EducationManager
                  educations={profile.educations}
                  onCreate={(values) => createItem("educations", values)}
                  onUpdate={(id, values) =>
                    updateItem("educations", id, values)
                  }
                  onDelete={(id) => deleteItem("educations", id)}
                />
              </div>
            )}

            {/* STEP 3: Lisensi & Sertifikasi */}
            {currentStep === 3 && (
              <div>
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="font-display text-2xl font-bold text-slate-900">
                      Lisensi &amp; Sertifikasi
                    </h2>
                    <p className="mt-1 text-xs text-slate-500">
                      Tambahan sertifikasi otomatis tampil di halaman profil.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setAddingLicense((prev) => !prev)}
                    className="cursor-pointer text-sm font-semibold text-blue-600 hover:underline"
                  >
                    {addingLicense ? "Batal" : "+ Tambah"}
                  </button>
                </div>

                {addingLicense && (
                  <form
                    onSubmit={handleAddLicense}
                    className="mt-5 space-y-3 rounded-2xl border border-blue-100 bg-blue-50/30 p-5"
                  >
                    <input
                      type="text"
                      required
                      value={licenseTitle}
                      onChange={(e) => setLicenseTitle(e.target.value)}
                      placeholder="Nama Sertifikasi / Lisensi"
                      className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm focus:border-blue-500 focus:outline-none"
                    />
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <input
                        type="text"
                        value={licenseIssuer}
                        onChange={(e) => setLicenseIssuer(e.target.value)}
                        placeholder="Penerbit (contoh: AWS, Google)"
                        className="rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm focus:border-blue-500 focus:outline-none"
                      />
                      <input
                        type="text"
                        value={licenseYear}
                        onChange={(e) => setLicenseYear(e.target.value)}
                        placeholder="Tahun terbit"
                        className="rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm focus:border-blue-500 focus:outline-none"
                      />
                    </div>
                    <button
                      type="submit"
                      disabled={busy}
                      className="cursor-pointer rounded-full bg-blue-600 px-5 py-2 text-xs font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
                    >
                      {busy ? "Menyimpan..." : "Simpan Sertifikasi"}
                    </button>
                  </form>
                )}

                <div className="mt-5 space-y-3">
                  {profile.certifications.map((cert) => (
                    <div
                      key={cert.id}
                      className="rounded-2xl border border-slate-200/80 p-5"
                    >
                      <h3 className="font-display text-base font-bold text-slate-900">
                        {cert.title}
                      </h3>
                      {cert.issuer && (
                        <p className="text-sm text-slate-600">{cert.issuer}</p>
                      )}
                      {cert.year && (
                        <p className="mt-1 text-xs text-slate-400">
                          Diterbitkan {cert.year}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* STEP 4: Keahlian */}
            {currentStep === 4 && (
              <div>
                <h2 className="font-display text-2xl font-bold text-slate-900">
                  Keahlian
                </h2>
                <p className="mt-1 text-xs text-slate-500">
                  Skill yang ditambahkan di sini otomatis memperbarui profil
                  Keriva-mu.
                </p>

                <div className="mt-5 flex flex-wrap gap-2">
                  {profile.skills.map((skill) => (
                    <span
                      key={skill.id}
                      className="inline-flex items-center gap-1.5 rounded-full border border-blue-100 bg-blue-50/70 px-3.5 py-1.5 text-xs font-medium text-slate-700"
                    >
                      {skill.name}
                      <button
                        type="button"
                        onClick={() => handleDeleteSkill(skill.id)}
                        aria-label={`Hapus ${skill.name}`}
                        className="cursor-pointer text-slate-400 hover:text-blue-600"
                      >
                        ×
                      </button>
                    </span>
                  ))}
                </div>

                <form
                  onSubmit={handleAddSkill}
                  className="mt-5 flex items-center gap-2"
                >
                  <input
                    type="text"
                    value={newSkill}
                    onChange={(e) => setNewSkill(e.target.value)}
                    placeholder="Tambahkan keahlian baru..."
                    className="flex-1 rounded-full border border-slate-200 px-4 py-2.5 text-sm focus:border-blue-500 focus:outline-none"
                  />
                  <button
                    type="submit"
                    disabled={busy}
                    className="cursor-pointer rounded-full bg-blue-600 px-5 py-2.5 text-xs font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
                  >
                    {busy ? "Menyimpan..." : "+ Tambah"}
                  </button>
                </form>
              </div>
            )}

            {/* STEP 5: Bahasa */}
            {currentStep === 5 && (
              <div>
                <div className="flex items-center justify-between">
                  <h2 className="font-display text-2xl font-bold text-slate-900">
                    Bahasa
                  </h2>
                  <button
                    type="button"
                    onClick={() => setAddingLang((prev) => !prev)}
                    className="cursor-pointer text-sm font-semibold text-blue-600 hover:underline"
                  >
                    {addingLang ? "Batal" : "+ Tambah"}
                  </button>
                </div>

                {addingLang && (
                  <form
                    onSubmit={handleAddLanguage}
                    className="mt-4 flex flex-col gap-3 rounded-2xl border border-blue-100 bg-blue-50/30 p-4 sm:flex-row"
                  >
                    <input
                      type="text"
                      required
                      value={langName}
                      onChange={(e) => setLangName(e.target.value)}
                      placeholder="Bahasa (contoh: Bahasa Jepang)"
                      className="flex-1 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm focus:border-blue-500 focus:outline-none"
                    />
                    <select
                      value={langLevel}
                      onChange={(e) => setLangLevel(e.target.value)}
                      className="rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm focus:border-blue-500 focus:outline-none"
                    >
                      <option value="Dasar">Dasar</option>
                      <option value="Menengah">Menengah</option>
                      <option value="Profesional">Profesional</option>
                      <option value="Bahasa Ibu">Bahasa Ibu</option>
                    </select>
                    <button
                      type="submit"
                      disabled={busy}
                      className="cursor-pointer rounded-full bg-blue-600 px-5 py-2 text-xs font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
                    >
                      {busy ? "Menyimpan..." : "Simpan"}
                    </button>
                  </form>
                )}

                <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {profile.languages.map((lang) => (
                    <div
                      key={lang.id}
                      className="rounded-2xl border border-slate-200/80 px-5 py-4"
                    >
                      <p className="font-display text-sm font-bold text-slate-900">
                        {lang.name}
                      </p>
                      {lang.level && (
                        <p className="text-xs text-slate-500">{lang.level}</p>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* STEP 6: Ringkasan Pribadi */}
            {currentStep === 6 && (
              <div>
                <h2 className="font-display text-2xl font-bold text-slate-900">
                  Ringkasan pribadi
                </h2>
                <p className="mt-1 text-xs text-slate-500">
                  Perubahan ringkasan otomatis diperbarui di halaman profilmu.
                </p>

                <textarea
                  rows={5}
                  value={summaryDraft || profile.summary}
                  onChange={(e) => setSummaryDraft(e.target.value)}
                  className="mt-5 w-full rounded-2xl border border-slate-200 p-4 text-sm leading-relaxed text-slate-700 focus:border-blue-500 focus:outline-none"
                />

                <div className="mt-4 flex items-center gap-3">
                  <button
                    type="button"
                    onClick={handleSaveSummary}
                    disabled={busy}
                    className="cursor-pointer rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-700 disabled:opacity-60"
                  >
                    {busy ? "Menyimpan..." : "Simpan ringkasan"}
                  </button>
                  {summaryDraft && (
                    <button
                      type="button"
                      onClick={() => setSummaryDraft("")}
                      className="cursor-pointer rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-semibold text-slate-600 transition-colors hover:bg-slate-50"
                    >
                      Batalkan perubahan
                    </button>
                  )}
                </div>
              </div>
            )}

            {/* STEP 7: Selesai & Generate CV ATS */}
            {currentStep === 7 && (
              <div>
                <h2 className="font-display text-2xl font-bold text-slate-900 print:hidden">
                  Generate CV ATS
                </h2>
                <p className="mt-1 text-sm text-slate-500 print:hidden">
                  AI CV Agent menyusun CV berstandar ATS dari seluruh data profil
                  di atas, lalu menyesuaikan ringkasan, keahlian, lisensi, dan 3
                  proyek terbaik dengan Posisi &amp; Perusahaan Tujuan yang kamu
                  isi pada bagian <strong>Tujuan CV</strong> di atas halaman.
                </p>

                {generatedFileName ? (
                  <div className="mt-6 space-y-6 print:mt-0">
                    <div className="rounded-2xl border border-emerald-200 bg-emerald-50/60 p-6 print:hidden">
                      <p className="font-display text-base font-bold text-emerald-900">
                        CV ATS berhasil dibuat!
                      </p>
                      <p className="mt-1 text-sm text-emerald-800">
                        Berkas <strong>{generatedFileName}</strong> sudah
                        tersimpan di akunmu dan siap diunduh/dikirim ke
                        perusahaan tujuan.
                      </p>
                      {tailored && (
                        <p className="mt-2 text-xs leading-relaxed text-emerald-700">
                          AI CV Agent menyesuaikan isi dengan posisi{" "}
                          <strong>{targetRole.trim()}</strong>:{" "}
                          {tailored.skills.length} keahlian,{" "}
                          {tailored.certifications.length} lisensi, dan{" "}
                          {tailored.projects.length} proyek terbaik. Bagian yang
                          tidak sejalan dengan posisi tujuan tidak dicantumkan.
                        </p>
                      )}
                      <div className="mt-5 flex flex-wrap gap-3">
                        {profile.cv.url && (
                          <a
                            href={profile.cv.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-emerald-600 px-5 py-2.5 text-xs font-semibold text-white hover:bg-emerald-700"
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
                              <path d="M12 3v12" />
                              <path d="m7 10 5 5 5-5" />
                              <path d="M5 21h14" />
                            </svg>
                            Unduh CV (PDF)
                          </a>
                        )}
                        <button
                          type="button"
                          onClick={() => router.push("/profil")}
                          className="cursor-pointer rounded-full bg-blue-600 px-5 py-2.5 text-xs font-semibold text-white hover:bg-blue-700"
                        >
                          Lihat di Profil
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setGeneratedFileName(null);
                            setTailored(null);
                          }}
                          className="cursor-pointer rounded-full border border-slate-200 bg-white px-5 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                        >
                          Buat Versi Lain
                        </button>
                      </div>
                    </div>

                    <AtsCvPreview
                      profile={profile}
                      targetRole={targetRole}
                      targetCompany={targetCompany}
                      tailored={tailored}
                    />
                  </div>
                ) : (
                  <div className="mt-6 rounded-2xl border border-dashed border-slate-200 bg-slate-50/60 p-5 text-xs leading-relaxed text-slate-600">
                    {targetRole.trim() ? (
                      <>
                        Siap digenerate untuk posisi{" "}
                        <strong className="text-slate-900">
                          {targetRole.trim()}
                        </strong>
                        {targetCompany.trim() ? (
                          <>
                            {" "}
                            di{" "}
                            <strong className="text-slate-900">
                              {targetCompany.trim()}
                            </strong>
                          </>
                        ) : null}
                        . AI akan menyesuaikan keahlian, lisensi, dan 3 proyek
                        terbaik. Klik{" "}
                        <strong className="text-slate-900">
                          Generate CV ATS Sekarang
                        </strong>{" "}
                        di bawah.
                      </>
                    ) : (
                      <>
                        Isi{" "}
                        <strong className="text-slate-900">
                          Posisi Tujuan
                        </strong>{" "}
                        pada bagian <strong>Tujuan CV</strong> di atas halaman
                        terlebih dahulu, lalu klik{" "}
                        <strong className="text-slate-900">
                          Generate CV ATS Sekarang
                        </strong>
                        .
                      </>
                    )}
                  </div>
                )}
              </div>
            )}

            {error && currentStep !== 0 && (
              <p className="mt-6 rounded-xl bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-600 print:hidden">
                {error}
              </p>
            )}

            {/* Step Navigation Footer */}
            <div className="mt-8 flex items-center justify-between border-t border-slate-100 pt-6 print:hidden">
              {currentStep > 0 ? (
                <button
                  type="button"
                  onClick={() => setCurrentStep((s) => Math.max(0, s - 1))}
                  className="cursor-pointer rounded-xl border border-slate-300 px-5 py-2.5 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50"
                >
                  Sebelumnya
                </button>
              ) : (
                <span />
              )}

              {currentStep < STEPS.length - 1 ? (
                <button
                  type="button"
                  onClick={() =>
                    setCurrentStep((s) => Math.min(STEPS.length - 1, s + 1))
                  }
                  className="cursor-pointer rounded-xl border border-slate-900 bg-white px-6 py-2.5 text-sm font-semibold text-slate-900 transition-colors hover:bg-slate-900 hover:text-white"
                >
                  Berikutnya
                </button>
              ) : (
                !generatedFileName && (
                  <button
                    type="button"
                    onClick={handleGenerateAtsCv}
                    disabled={busy}
                    className="inline-flex cursor-pointer items-center gap-2.5 rounded-xl bg-blue-600 px-6 py-2.5 text-sm font-semibold text-white shadow-sm shadow-blue-600/20 transition-colors hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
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
                    <span>{busy ? "Membuat CV..." : "Generate CV ATS Sekarang"}</span>
                  </button>
                )
              )}
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
