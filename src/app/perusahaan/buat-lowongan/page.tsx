"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { AlertDialog } from "@/components/AlertDialog";
import { Navbar } from "@/components/Navbar";

type DecomposedRole = {
  id: string;
  title: string;
  summary: string;
  estimatedSalary?: string;
  responsibilities: string[];
  qualifications: string[];
};

type ScreeningQuestion = {
  id: string;
  question: string;
  importance: "Wajib" | "Nilai Tambah";
  answerType: "Teks Singkat" | "Angka / Gaji" | "Pilihan";
  expectedAnswer: string;
};

const DEFAULT_QUESTIONS: ScreeningQuestion[] = [
  {
    id: "q-1",
    question:
      "Apakah Anda memiliki hak bekerja penuh tanpa batasan di Indonesia?",
    importance: "Wajib",
    answerType: "Pilihan",
    expectedAnswer: "Ya, memiliki hak kerja penuh",
  },
  {
    id: "q-2",
    question: "Berapa ekspektasi gaji bulanan Anda?",
    importance: "Nilai Tambah",
    answerType: "Angka / Gaji",
    expectedAnswer: "Sesuai kisaran anggaran perusahaan",
  },
  {
    id: "q-3",
    question: "Berapa tahun pengalaman relevan Anda di posisi ini?",
    importance: "Wajib",
    answerType: "Teks Singkat",
    expectedAnswer: "Minimal 1 tahun pengalaman",
  },
];

const DUMMY_DECOMPOSED_ROLES: DecomposedRole[] = [
  {
    id: "r1",
    title: "Frontend Developer",
    summary:
      "Membangun antarmuka pengguna yang responsif, cepat, dan mudah digunakan.",
    responsibilities: [
      "Mengembangkan UI web menggunakan Next.js, React, dan Tailwind CSS.",
      "Mengintegrasikan REST API bersama tim Backend.",
    ],
    qualifications: [
      "Menguasai TypeScript, React/Next.js, dan responsive design.",
      "Pengalaman minimal 1 tahun membangun aplikasi web modern.",
    ],
  },
  {
    id: "r2",
    title: "Backend Developer",
    summary:
      "Merancang logika bisnis, API, dan autentikasi yang aman serta scalable.",
    responsibilities: [
      "Membangun endpoint API dan manajemen hak akses pengguna.",
      "Mengoptimalkan performa query dan integrasi layanan AI.",
    ],
    qualifications: [
      "Menguasai Node.js / Go / Python dan arsitektur REST API.",
      "Memahami keamanan aplikasi web dan caching.",
    ],
  },
  {
    id: "r3",
    title: "Database Engineer",
    summary:
      "Merancang skema basis data, indexing, dan menjaga integritas data.",
    responsibilities: [
      "Mendesain struktur tabel relasional dan migrasi database.",
      "Melakukan backup, tuning query, dan pemantauan performa DB.",
    ],
    qualifications: [
      "Berpengalaman dengan PostgreSQL / MySQL dan Redis.",
      "Memahami normalisasi data dan optimasi indeks.",
    ],
  },
  {
    id: "r4",
    title: "DevOps Engineer",
    summary:
      "Menyiapkan pipeline CI/CD, containerization, dan deployment agar aplikasi dapat diakses online.",
    responsibilities: [
      "Mengelola server cloud, Docker, dan otomasi deployment.",
      "Memantau uptime, logging, serta keamanan infrastruktur.",
    ],
    qualifications: [
      "Menguasai Docker, CI/CD, dan layanan cloud (AWS / GCP / VPS).",
      "Memahami manajemen domain, SSL, dan reverse proxy.",
    ],
  },
];

const WIZARD_STEPS = [
  { id: 0, label: "Klasifikasi" },
  { id: 1, label: "Pertanyaan" },
  { id: 2, label: "Tulis & AI" },
  { id: 3, label: "Kelola" },
] as const;

export default function BuatLowonganPerusahaanPage() {
  const [step, setStep] = useState<"form" | "wizard">("form");
  const [publishedModalOpen, setPublishedModalOpen] = useState(false);
  const [wizardStep, setWizardStep] = useState(0);

  // Initial form state
  const [jobTitle, setJobTitle] = useState("");
  const [location, setLocation] = useState("");
  const [idealPrompt, setIdealPrompt] = useState("");
  const [attachedFile, setAttachedFile] = useState<string | null>(null);
  const [attachedFileText, setAttachedFileText] = useState<string>("");

  // Wizard Step 0: Klasifikasi
  const [workplaceOption, setWorkplaceOption] = useState("On-site");
  const [workType, setWorkType] = useState("Full-time");
  const [payType, setPayType] = useState("Bulanan");
  const [currency, setCurrency] = useState("IDR");
  const [payMin, setPayMin] = useState("");
  const [payMax, setPayMax] = useState("");
  const [showPay, setShowPay] = useState(true);
  const [advertisePrivately, setAdvertisePrivately] = useState(false);

  // Wizard Step 1: Pertanyaan Pelamar (dibuat otomatis oleh AI Job Decomposer)
  const [adTier] = useState<"standar" | "prioritas">("standar");
  const [questions, setQuestions] =
    useState<ScreeningQuestion[]>(DEFAULT_QUESTIONS);
  const [draftSaved, setDraftSaved] = useState(false);
  const [savedDraftIds, setSavedDraftIds] = useState<string[]>([]);
  const [draftAlertOpen, setDraftAlertOpen] = useState(false);

  // Wizard Step 2: AI Job Decomposer roles (editable & AI-revisable)
  const [roles, setRoles] = useState<DecomposedRole[]>(DUMMY_DECOMPOSED_ROLES);
  const [editingRoleId, setEditingRoleId] = useState<string | null>(null);
  const [roleToDelete, setRoleToDelete] = useState<DecomposedRole | null>(null);
  const [aiRevisionPrompt, setAiRevisionPrompt] = useState("");
  const [aiRevisionNote, setAiRevisionNote] = useState<string | null>(null);

  // Status penyimpanan ke backend (POST /api/jobs) & AI Decomposer
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [decomposing, setDecomposing] = useState(false);
  const [decomposeError, setDecomposeError] = useState<string | null>(null);
  const [aiFilledSummary, setAiFilledSummary] = useState<string | null>(null);
  const [revising, setRevising] = useState(false);

  const handleAiRevise = async (e: React.FormEvent) => {
    e.preventDefault();
    const prompt = aiRevisionPrompt.trim();
    if (!prompt || revising) return;
    setRevising(true);

    try {
      const res = await fetch("/api/jobs/decompose/revise", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ roles, revisionPrompt: prompt }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        roles?: DecomposedRole[];
        error?: string;
      };
      if (res.ok && data.roles) {
        setRoles(data.roles);
        setAiRevisionNote(`Revisi diterapkan berdasarkan instruksi: "${prompt}"`);
        setAiRevisionPrompt("");
      } else {
        setAiRevisionNote(data.error ?? "Gagal merevisi hasil AI.");
      }
    } catch {
      setAiRevisionNote("Koneksi ke AI gagal saat merevisi.");
    } finally {
      setRevising(false);
    }
  };

  const handleAddManualRole = () => {
    const newId = `r-${Date.now()}`;
    setRoles((prev) => [
      ...prev,
      {
        id: newId,
        title: "Posisi Baru",
        summary: "Deskripsi singkat peran yang dibutuhkan.",
        responsibilities: ["Tanggung jawab utama posisi ini."],
        qualifications: ["Kualifikasi minimal yang dibutuhkan."],
      },
    ]);
    setEditingRoleId(newId);
  };

  const displayTitle = jobTitle.trim() || "Backend Developer";
  const displayLocation = location.trim() || "Sidoarjo, Jawa Timur";

  const handleNext = async (e: React.FormEvent) => {
    e.preventDefault();
    setDecomposeError(null);
    setSubmitError(null);

    const combinedPrompt = [idealPrompt.trim(), attachedFileText.trim()]
      .filter(Boolean)
      .join("\n\n");

    if (!combinedPrompt && !jobTitle.trim()) {
      setDecomposeError(
        "Isi judul posisi/proyek atau ceritakan kebutuhan kandidat agar AI dapat menyusun lowongan."
      );
      return;
    }

    setDecomposing(true);
    try {
      const res = await fetch("/api/jobs/decompose", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt: combinedPrompt || jobTitle.trim(),
          jobTitle: jobTitle.trim(),
          location: location.trim(),
        }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        roles?: DecomposedRole[];
        questions?: ScreeningQuestion[];
        classification?: {
          suggestedTitle?: string;
          suggestedLocation?: string;
          workplaceOption?: string;
          workType?: string;
          payType?: string;
          payMin?: string;
          payMax?: string;
        } | null;
        error?: string;
      };

      if (!res.ok || !data.roles || data.roles.length === 0) {
        setDecomposeError(
          data.error ?? "AI gagal memproses kebutuhan. Silakan coba lagi."
        );
        return;
      }

      setRoles(data.roles);
      if (Array.isArray(data.questions) && data.questions.length > 0) {
        setQuestions(data.questions);
      }

      // Otomatis isi klasifikasi & estimasi gaji bila tersedia dari AI
      const cls = data.classification;
      if (cls) {
        if (!jobTitle.trim() && cls.suggestedTitle) {
          setJobTitle(cls.suggestedTitle);
        }
        if (!location.trim() && cls.suggestedLocation) {
          setLocation(cls.suggestedLocation);
        }
        if (
          cls.workplaceOption &&
          ["On-site", "Hybrid", "Remote"].includes(cls.workplaceOption)
        ) {
          setWorkplaceOption(cls.workplaceOption);
        }
        if (
          cls.workType &&
          ["Full-time", "Paruh waktu", "Kontrak", "Temporer"].includes(
            cls.workType
          )
        ) {
          setWorkType(cls.workType);
        }
        if (
          cls.payType &&
          ["Bulanan", "Tahunan", "Per jam"].includes(cls.payType)
        ) {
          setPayType(cls.payType);
        }
        if (cls.payMin && !payMin.trim()) {
          setPayMin(String(cls.payMin).replace(/[^\d]/g, ""));
        }
        if (cls.payMax && !payMax.trim()) {
          setPayMax(String(cls.payMax).replace(/[^\d]/g, ""));
        }
      }

      setAiFilledSummary(
        `AI Job Decomposer telah menyusun ${data.roles.length} posisi serta mengisi klasifikasi & estimasi gaji secara otomatis. Silakan cek dan sesuaikan di bawah.`
      );
      setWizardStep(0);
      setStep("wizard");
    } catch {
      setDecomposeError(
        "Koneksi ke layanan AI gagal. Pastikan jaringan stabil dan coba lagi."
      );
    } finally {
      setDecomposing(false);
    }
  };

  /**
   * Menyimpan atau memperbarui lowongan ke database (1 lowongan terpisah per role,
   * konsisten dengan /perusahaan/ai-job-decomposer).
   */
  const saveJob = async (status: "DRAFT" | "PUBLISHED") => {
    const resolvedFallbackTitle =
      jobTitle.trim() || (status === "DRAFT" ? "Draf Lowongan" : "");
    const resolvedLocation =
      location.trim() || (status === "DRAFT" ? "Indonesia" : "");

    const targetRoles =
      roles.length > 0
        ? roles
        : [
            {
              id: "single",
              title: resolvedFallbackTitle,
              summary: idealPrompt.trim(),
              responsibilities: [],
              qualifications: [],
            },
          ];

    if (
      !resolvedLocation ||
      targetRoles.every((r) => !r.title.trim() && !resolvedFallbackTitle)
    ) {
      setSubmitError("Judul posisi dan lokasi lowongan wajib diisi.");
      return;
    }

    setSubmitting(true);
    setSubmitError(null);

    try {
      const nextDraftIds: string[] = [];

      for (let idx = 0; idx < targetRoles.length; idx++) {
        const role = targetRoles[idx];
        const existingId = savedDraftIds[idx];
        const url = existingId ? `/api/jobs/${existingId}` : "/api/jobs";
        const method = existingId ? "PATCH" : "POST";

        const response = await fetch(url, {
          method,
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            title: role.title.trim() || resolvedFallbackTitle,
            location: resolvedLocation,
            status,
            idealPrompt: idealPrompt.trim(),
            attachedFileName: attachedFile,
            workplaceOption,
            workType,
            payType,
            currency,
            payMin: payMin.trim(),
            payMax: payMax.trim(),
            showPay,
            advertisePrivately,
            adTier,
            roles: [
              {
                title: role.title.trim() || resolvedFallbackTitle,
                summary: role.summary,
                responsibilities: role.responsibilities.filter((item) =>
                  item.trim()
                ),
                qualifications: role.qualifications.filter((item) =>
                  item.trim()
                ),
              },
            ],
          }),
        });

        const data = (await response.json().catch(() => ({}))) as {
          job?: { id: string };
          error?: string;
        };

        if (!response.ok) {
          setSubmitError(data.error ?? "Gagal menyimpan lowongan. Coba lagi.");
          return;
        }

        if (data.job?.id) {
          nextDraftIds.push(data.job.id);
        }
      }

      if (status === "DRAFT") {
        setSavedDraftIds(nextDraftIds);
        setDraftSaved(true);
        setDraftAlertOpen(true);
        return;
      }

      setSavedDraftIds([]);
      setPublishedModalOpen(true);
    } catch {
      setSubmitError("Tidak dapat terhubung ke server. Coba lagi.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-white text-slate-900">
      <Navbar />

      <main className="mx-auto max-w-6xl px-4 pt-32 pb-20 sm:px-6 lg:px-8">
        {/* TAHAP AWAL: Judul, Lokasi, & Prompt AI */}
        {step === "form" && (
          <div className="grid grid-cols-1 items-start gap-12 lg:grid-cols-12 lg:gap-12">
            {/* Sisi Kiri: Judul & AssetCreateJobNew.png */}
            <div className="lg:col-span-5">
              <span className="inline-flex items-center rounded-full border border-blue-100 bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-600">
                AI Job Decomposer
              </span>
              <h1 className="font-display mt-3 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
                Buat Lowongan Kerja
              </h1>
              <p className="mt-2.5 text-sm leading-relaxed text-slate-500">
                Jelaskan kebutuhan proyek atau posisi yang dicari, lalu biarkan
                AI menyusun struktur role dan kualifikasinya untukmu.
              </p>

              <div className="mt-14 flex justify-center lg:mt-16 lg:justify-start">
                <Image
                  src="/AssetCreateJobNew.png"
                  alt="Ilustrasi kandidat potensial Keriva"
                  width={460}
                  height={460}
                  priority
                  className="h-auto w-full max-w-sm object-contain lg:max-w-md"
                />
              </div>
            </div>

            {/* Sisi Kanan: Form Input Lowongan */}
            <form onSubmit={handleNext} className="space-y-6 lg:col-span-7">
              <div>
                <label
                  htmlFor="company-job-title"
                  className="mb-1 block text-sm font-semibold text-slate-900"
                >
                  Judul posisi{" "}
                  <span className="font-normal text-slate-400">
                    (opsional jika mengisi kotak AI di bawah)
                  </span>
                </label>
                <p className="mb-2 text-xs text-slate-500">
                  Isi jika ingin membuat 1 posisi spesifik. Jika ingin memecah
                  proyek menjadi banyak posisi, langsung ceritakan di kotak AI
                  Job Decomposer.
                </p>
                <div className="flex items-center gap-3 rounded-xl border border-slate-300 bg-white px-4 py-3 transition-colors focus-within:border-blue-600 focus-within:ring-4 focus-within:ring-blue-500/10">
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    className="h-4 w-4 shrink-0 text-slate-400"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <rect x="2" y="7" width="20" height="14" rx="2" />
                    <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" />
                  </svg>
                  <input
                    id="company-job-title"
                    type="text"
                    required={!idealPrompt.trim()}
                    value={jobTitle}
                    onChange={(e) => setJobTitle(e.target.value)}
                    placeholder="Contoh: Backend Developer (untuk 1 posisi)"
                    className="w-full bg-transparent text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="company-job-location"
                  className="mb-2 block text-sm font-semibold text-slate-900"
                >
                  Lokasi
                </label>
                <div className="flex items-center gap-3 rounded-xl border border-slate-300 bg-white px-4 py-3 transition-colors focus-within:border-blue-600 focus-within:ring-4 focus-within:ring-blue-500/10">
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    className="h-4 w-4 shrink-0 text-slate-400"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
                    <circle cx="12" cy="10" r="3" />
                  </svg>
                  <input
                    id="company-job-location"
                    type="text"
                    required
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    placeholder="Masukkan kota, wilayah, atau Remote"
                    className="w-full bg-transparent text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none"
                  />
                </div>
              </div>

              {/* Box Prompt AI Job Decomposer */}
              <div className="rounded-2xl border border-blue-100 bg-blue-50/70 p-5 sm:p-6">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="font-display text-base font-bold text-slate-900">
                    Seperti apa kebutuhan proyek &amp; kandidat idealmu?
                  </h2>
                  <span className="rounded-full bg-blue-600 px-3 py-1 text-[11px] font-semibold text-white">
                    Direkomendasikan
                  </span>
                </div>

                <p className="mt-1.5 text-xs leading-relaxed text-slate-600 sm:text-sm">
                  Ceritakan kebutuhan tim atau keahlian yang kamu cari. AI Job
                  Decomposer akan otomatis memecahnya menjadi posisi, deskripsi
                  pekerjaan, dan kualifikasi siap terbit.
                </p>

                <div className="mt-4 rounded-xl border border-slate-200 bg-white p-3.5 focus-within:border-blue-500">
                  <textarea
                    rows={5}
                    value={idealPrompt}
                    onChange={(e) => setIdealPrompt(e.target.value)}
                    placeholder="Contoh: Saya membutuhkan tim untuk mengembangkan website dari awal, mulai dari frontend, backend, database, hingga deployment agar dapat diakses secara online."
                    className="w-full resize-none bg-transparent text-sm leading-relaxed text-slate-800 placeholder:text-slate-400 focus:outline-none"
                  />

                  <div className="mt-2 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3">
                    <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:border-blue-300 hover:text-blue-600">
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
                        <path d="M21.44 11.05l-9.19 9.19a6 6 0 0 1-8.49-8.49l9.19-9.19a4 4 0 0 1 5.66 5.66l-9.2 9.19a2 2 0 0 1-2.83-2.83l8.49-8.48" />
                      </svg>
                      <span>
                        {attachedFile
                          ? attachedFile
                          : "Upload detail pekerjaan"}
                      </span>
                      <input
                        type="file"
                        accept=".pdf,.doc,.docx,.txt,.md"
                        className="hidden"
                        onChange={async (e) => {
                          const file = e.target.files?.[0];
                          if (!file) return;
                          setAttachedFile(file.name);
                          if (
                            file.type.startsWith("text/") ||
                            /\.(txt|md|csv)$/i.test(file.name)
                          ) {
                            const txt = await file.text().catch(() => "");
                            setAttachedFileText(txt.slice(0, 4000));
                          } else {
                            setAttachedFileText(
                              `Lampiran dokumen: ${file.name}`
                            );
                          }
                        }}
                      />
                    </label>

                    <div className="flex flex-wrap items-center gap-1.5">
                      {[
                        {
                          label: "Tim Website",
                          text: "Saya membutuhkan tim untuk mengembangkan website dari awal, mulai dari frontend, backend, database, hingga deployment agar dapat diakses secara online.",
                        },
                        {
                          label: "Aplikasi Mobile",
                          text: "Saya membutuhkan tim untuk membangun aplikasi mobile Android dan iOS beserta REST API dan UI/UX design yang modern.",
                        },
                      ].map((tpl) => (
                        <button
                          key={tpl.label}
                          type="button"
                          onClick={() => setIdealPrompt(tpl.text)}
                          className="cursor-pointer rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-medium text-slate-600 transition-colors hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700"
                        >
                          + {tpl.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {decomposeError && (
                <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-700">
                  {decomposeError}
                </div>
              )}

              <p className="text-[11px] leading-relaxed text-slate-400">
                Pastikan tidak mencantumkan informasi sensitif atau data pribadi
                yang bersifat rahasia. Dengan melanjutkan, Anda menyetujui
                pedoman rekrutmen Keriva.
              </p>

              <div className="flex items-center justify-between pt-1">
                <Link
                  href="/perusahaan"
                  className="text-xs font-semibold text-slate-500 hover:text-slate-800"
                >
                  Kembali ke halaman perusahaan
                </Link>

                <button
                  type="submit"
                  disabled={decomposing}
                  className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-blue-600 px-7 py-3 text-sm font-semibold text-white shadow-md shadow-blue-600/20 transition-all hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  <span>
                    {decomposing ? "AI Menyusun Role..." : "Lanjut"}
                  </span>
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
            </form>
          </div>
        )}

        {/* TAHAP LANJUTAN: Wizard 4 Step (Klasifikasi -> Tipe Iklan -> Tulis & AI -> Kelola) */}
        {step === "wizard" && (
          <div className="mx-auto max-w-3xl">
            <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              Buat lowongan kerja
            </h1>

            {/* 4-Step Horizontal Stepper */}
            <nav
              aria-label="Tahapan buat lowongan"
              className="mt-6 grid grid-cols-4 gap-2 border-b border-slate-100 pb-6"
            >
              {WIZARD_STEPS.map((item, idx) => {
                const isActive = wizardStep === item.id;
                const isDone = wizardStep > item.id;

                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setWizardStep(item.id)}
                    className="group flex cursor-pointer flex-col items-start text-left focus:outline-none"
                  >
                    <div className="flex w-full items-center">
                      <span
                        className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 transition-all ${
                          isActive
                            ? "border-blue-600 bg-white ring-4 ring-blue-100"
                            : isDone
                              ? "border-blue-600 bg-blue-600 text-white"
                              : "border-slate-300 bg-white"
                        }`}
                      >
                        {isActive ? (
                          <span className="h-2 w-2 rounded-full bg-blue-600" />
                        ) : isDone ? (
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
                        ) : null}
                      </span>
                      {idx < WIZARD_STEPS.length - 1 && (
                        <span className="mx-2 h-0.5 flex-1 border-t-2 border-dotted border-slate-200" />
                      )}
                    </div>
                    <span
                      className={`mt-2 text-xs ${
                        isActive
                          ? "font-bold text-slate-900"
                          : "font-medium text-slate-500 group-hover:text-slate-800"
                      }`}
                    >
                      {item.label}
                    </span>
                  </button>
                );
              })}
            </nav>

            {/* Banner Info Hasil AI Otomatis */}
            {aiFilledSummary && (
              <div className="mt-5 flex items-start gap-3 rounded-2xl border border-blue-200 bg-blue-50/70 px-4 py-3 text-xs text-blue-900">
                <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-blue-600 text-[10px] font-bold text-white">
                  AI
                </span>
                <p className="leading-relaxed">{aiFilledSummary}</p>
              </div>
            )}

            {/* STEP 0: Klasifikasi */}
            {wizardStep === 0 && (
              <div className="mt-7 space-y-6">
                <div>
                  <h2 className="font-display text-xl font-bold text-slate-900">
                    {displayTitle}{" "}
                    <span className="font-normal text-slate-500">di</span>{" "}
                    {displayLocation}
                  </h2>
                  <p className="mt-1 text-xs leading-relaxed text-slate-500 sm:text-sm">
                    Kami telah menyusun draf awal menggunakan AI berdasarkan
                    informasi yang kamu bagikan. Tinjau dan sesuaikan sebelum
                    melanjutkan.
                  </p>
                </div>

                {/* Opsi tempat kerja */}
                <div>
                  <label
                    htmlFor="wiz-workplace"
                    className="mb-2 block text-xs font-bold text-slate-800"
                  >
                    Opsi tempat kerja
                  </label>
                  <select
                    id="wiz-workplace"
                    value={workplaceOption}
                    onChange={(e) => setWorkplaceOption(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
                  >
                    <option value="On-site">On-site (Kantor)</option>
                    <option value="Hybrid">Hybrid</option>
                    <option value="Remote">Remote</option>
                  </select>
                </div>

                {/* Tipe pekerjaan */}
                <div>
                  <span className="mb-2 block text-xs font-bold text-slate-800">
                    Tipe pekerjaan
                  </span>
                  <div className="inline-flex flex-wrap rounded-xl border border-slate-200 bg-white">
                    {["Full-time", "Part-time", "Kontrak", "Kasual"].map(
                      (item) => {
                        const active = workType === item;
                        return (
                          <button
                            key={item}
                            type="button"
                            onClick={() => setWorkType(item)}
                            className={`cursor-pointer border-r border-slate-200 px-5 py-2.5 text-xs font-semibold first:rounded-l-xl last:rounded-r-xl last:border-r-0 transition-colors ${
                              active
                                ? "bg-blue-50 text-blue-700 ring-1 ring-inset ring-blue-600"
                                : "text-slate-600 hover:bg-slate-50"
                            }`}
                          >
                            {item}
                          </button>
                        );
                      }
                    )}
                  </div>
                </div>

                {/* Jenis gaji */}
                <div>
                  <span className="mb-2 block text-xs font-bold text-slate-800">
                    Jenis gaji
                  </span>
                  <div className="inline-flex rounded-xl border border-slate-200 bg-white">
                    {["Per Jam", "Bulanan", "Tahunan"].map((item) => {
                      const active = payType === item;
                      return (
                        <button
                          key={item}
                          type="button"
                          onClick={() => setPayType(item)}
                          className={`cursor-pointer border-r border-slate-200 px-5 py-2.5 text-xs font-semibold first:rounded-l-xl last:rounded-r-xl last:border-r-0 transition-colors ${
                            active
                              ? "bg-blue-50 text-blue-700 ring-1 ring-inset ring-blue-600"
                              : "text-slate-600 hover:bg-slate-50"
                          }`}
                        >
                          {item}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Rentang gaji */}
                <div>
                  <div className="flex items-center gap-1.5">
                    <span className="text-xs font-bold text-slate-800">
                      Rentang gaji
                    </span>
                    <span
                      title="Rentang gaji membantu AI mencocokkan kandidat yang sesuai"
                      className="inline-flex h-4 w-4 items-center justify-center rounded-full border border-slate-300 text-[10px] font-semibold text-slate-500"
                    >
                      ?
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-slate-500">
                    Masukkan rentang gaji untuk ditawarkan kepada kandidat. Jika
                    nominal pasti, isi angka yang sama di kedua kolom.
                  </p>

                  <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-12">
                    <div className="sm:col-span-2">
                      <label
                        htmlFor="wiz-currency"
                        className="mb-1 block text-[11px] font-medium text-slate-600"
                      >
                        Mata Uang
                      </label>
                      <select
                        id="wiz-currency"
                        value={currency}
                        onChange={(e) => setCurrency(e.target.value)}
                        className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
                      >
                        <option value="IDR">IDR</option>
                        <option value="USD">USD</option>
                        <option value="SGD">SGD</option>
                      </select>
                    </div>

                    <div className="sm:col-span-5">
                      <label
                        htmlFor="wiz-pay-min"
                        className="mb-1 block text-[11px] font-medium text-slate-600"
                      >
                        Dari
                      </label>
                      <input
                        id="wiz-pay-min"
                        type="text"
                        value={payMin}
                        onChange={(e) => setPayMin(e.target.value)}
                        placeholder="Masukkan gaji minimum"
                        className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none"
                      />
                    </div>

                    <div className="sm:col-span-5">
                      <label
                        htmlFor="wiz-pay-max"
                        className="mb-1 block text-[11px] font-medium text-slate-600"
                      >
                        Hingga
                      </label>
                      <input
                        id="wiz-pay-max"
                        type="text"
                        value={payMax}
                        onChange={(e) => setPayMax(e.target.value)}
                        placeholder="Masukkan gaji maksimum"
                        className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none"
                      />
                    </div>
                  </div>

                  {/* Salary Insight Box */}
                  <div className="mt-4 rounded-xl bg-slate-100/80 p-4 sm:p-5">
                    <p className="text-xs leading-relaxed text-slate-700">
                      Lowongan <strong>{displayTitle}</strong> di{" "}
                      <strong>{displayLocation}</strong> umumnya menawarkan{" "}
                      <strong>Rp 5.500.000</strong> hingga{" "}
                      <strong>Rp 6.000.000</strong> per bulan.
                    </p>

                    <div className="mt-4">
                      <div className="grid grid-cols-3 text-center text-[11px] font-semibold text-slate-600">
                        <span>Rendah</span>
                        <span>Rata-rata</span>
                        <span>Tinggi</span>
                      </div>
                      <div className="relative mt-2 flex items-center">
                        <div className="h-2.5 w-full rounded-full bg-slate-200" />
                        <span className="absolute left-2 h-3.5 w-3.5 rounded-full border-2 border-white bg-blue-600 shadow" />
                      </div>
                      <div className="mt-2 flex justify-between text-[11px] text-slate-500">
                        <span>5 jt</span>
                        <span>5,5 jt</span>
                        <span>6 jt</span>
                        <span>6,5 jt</span>
                      </div>
                    </div>
                  </div>
                  <p className="mt-2 text-[11px] leading-relaxed text-slate-400">
                    Insight gaji ini merupakan panduan berdasarkan data pasar
                    Keriva untuk peran serupa dan bersifat referensi.
                  </p>
                </div>

                {/* Tampilkan gaji */}
                <div>
                  <span className="mb-2 block text-xs font-bold text-slate-800">
                    Tampilkan gaji di lowongan
                  </span>
                  <div className="inline-flex rounded-xl border border-slate-200 bg-white">
                    <button
                      type="button"
                      onClick={() => setShowPay(true)}
                      className={`cursor-pointer rounded-l-xl border-r border-slate-200 px-6 py-2 text-xs font-semibold transition-colors ${
                        showPay
                          ? "bg-blue-50 text-blue-700 ring-1 ring-inset ring-blue-600"
                          : "text-slate-600 hover:bg-slate-50"
                      }`}
                    >
                      Ya
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowPay(false)}
                      className={`cursor-pointer rounded-r-xl px-6 py-2 text-xs font-semibold transition-colors ${
                        !showPay
                          ? "bg-blue-50 text-blue-700 ring-1 ring-inset ring-blue-600"
                          : "text-slate-600 hover:bg-slate-50"
                      }`}
                    >
                      Tidak
                    </button>
                  </div>
                </div>

                {/* Iklankan secara privat */}
                <div>
                  <span className="mb-2 block text-xs font-bold text-slate-800">
                    Iklankan secara privat{" "}
                    <span className="font-normal text-slate-400">
                      (opsional)
                    </span>
                  </span>
                  <label className="inline-flex cursor-pointer items-center gap-3 text-xs text-slate-600">
                    <button
                      type="button"
                      role="switch"
                      aria-checked={advertisePrivately}
                      onClick={() => setAdvertisePrivately((prev) => !prev)}
                      className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer items-center rounded-full transition-colors ${
                        advertisePrivately ? "bg-blue-600" : "bg-slate-200"
                      }`}
                    >
                      <span
                        className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform ${
                          advertisePrivately
                            ? "translate-x-4"
                            : "translate-x-0.5"
                        }`}
                      />
                    </button>
                    <span>
                      Sembunyikan nama perusahaan, ulasan, dan branding di iklan
                      lowongan
                    </span>
                  </label>
                </div>
              </div>
            )}

            {/* STEP 1: Pertanyaan Pelamar (otomatis disusun AI Job Decomposer) */}
            {wizardStep === 1 && (
              <div className="mt-7 space-y-5">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <h2 className="font-display text-xl font-bold text-slate-900">
                      Pertanyaan untuk Pelamar
                    </h2>
                    <p className="mt-1 text-sm text-slate-500">
                      Tinjau pertanyaan penyaringan yang disusun AI. Pelamar akan
                      menjawab pertanyaan ini sebelum mengirim lamaran.
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-xs font-semibold text-slate-500">
                      {questions.length} dari 10 pertanyaan
                    </span>
                    <button
                      type="button"
                      disabled={questions.length >= 10}
                      onClick={() =>
                        setQuestions((prev) => [
                          ...prev,
                          {
                            id: `q-${Date.now()}`,
                            question: "",
                            importance: "Wajib",
                            answerType: "Teks Singkat",
                            expectedAnswer: "",
                          },
                        ])
                      }
                      className="cursor-pointer rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-blue-600 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      + Tambah Pertanyaan
                    </button>
                  </div>
                </div>

                <div className="space-y-4">
                  {questions.map((qItem, qIdx) => (
                    <div
                      key={qItem.id}
                      className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs space-y-4"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex-1">
                          <div className="mb-1.5 flex items-center gap-2">
                            <span className="text-xs font-bold text-slate-500">
                              Pertanyaan #{qIdx + 1}
                            </span>
                            {qItem.importance === "Wajib" && (
                              <span className="rounded-full bg-blue-50 px-2.5 py-0.5 text-[10px] font-bold text-blue-700">
                                Wajib Dijawab
                              </span>
                            )}
                          </div>
                          <input
                            type="text"
                            value={qItem.question}
                            onChange={(e) =>
                              setQuestions((prev) =>
                                prev.map((q) =>
                                  q.id === qItem.id
                                    ? { ...q, question: e.target.value }
                                    : q
                                )
                              )
                            }
                            placeholder="Tulis pertanyaan untuk pelamar..."
                            className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm font-medium text-slate-900 outline-none focus:border-blue-500"
                          />
                        </div>

                        <button
                          type="button"
                          onClick={() =>
                            setQuestions((prev) =>
                              prev.filter((q) => q.id !== qItem.id)
                            )
                          }
                          aria-label="Hapus pertanyaan"
                          className="mt-6 inline-flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-xl border border-rose-200 bg-rose-50 text-rose-600 transition-colors hover:bg-rose-600 hover:text-white"
                        >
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
                            <polyline points="3 6 5 6 21 6" />
                            <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                          </svg>
                        </button>
                      </div>

                      <div className="grid gap-4 sm:grid-cols-12">
                        {/* Prioritas: Wajib vs Nilai Tambah */}
                        <div className="sm:col-span-4">
                          <p className="mb-1.5 text-[11px] font-semibold text-slate-500">
                            Prioritas
                          </p>
                          <div className="grid grid-cols-2 rounded-xl border border-slate-200 bg-slate-50 p-1">
                            {(["Wajib", "Nilai Tambah"] as const).map((imp) => {
                              const active = qItem.importance === imp;
                              return (
                                <button
                                  key={imp}
                                  type="button"
                                  onClick={() =>
                                    setQuestions((prev) =>
                                      prev.map((q) =>
                                        q.id === qItem.id
                                          ? { ...q, importance: imp }
                                          : q
                                      )
                                    )
                                  }
                                  className={`cursor-pointer rounded-lg py-1.5 text-xs font-semibold transition-all ${
                                    active
                                      ? "bg-white text-blue-700 shadow-xs ring-1 ring-blue-200"
                                      : "text-slate-500 hover:text-slate-800"
                                  }`}
                                >
                                  {imp}
                                </button>
                              );
                            })}
                          </div>
                        </div>

                        {/* Tipe Jawaban */}
                        <div className="sm:col-span-3">
                          <label className="mb-1.5 block text-[11px] font-semibold text-slate-500">
                            Tipe Jawaban
                          </label>
                          <select
                            value={qItem.answerType}
                            onChange={(e) =>
                              setQuestions((prev) =>
                                prev.map((q) =>
                                  q.id === qItem.id
                                    ? {
                                        ...q,
                                        answerType: e.target
                                          .value as ScreeningQuestion["answerType"],
                                      }
                                    : q
                                )
                              )
                            }
                            className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-800 outline-none focus:border-blue-500"
                          >
                            <option value="Teks Singkat">Teks Singkat</option>
                            <option value="Angka / Gaji">Angka / Gaji</option>
                            <option value="Pilihan">Pilihan</option>
                          </select>
                        </div>

                        {/* Kriteria Jawaban Ideal */}
                        <div className="sm:col-span-5">
                          <label className="mb-1.5 block text-[11px] font-semibold text-slate-500">
                            Kriteria / Jawaban yang Diharapkan
                          </label>
                          <input
                            type="text"
                            value={qItem.expectedAnswer}
                            onChange={(e) =>
                              setQuestions((prev) =>
                                prev.map((q) =>
                                  q.id === qItem.id
                                    ? { ...q, expectedAnswer: e.target.value }
                                    : q
                                )
                              )
                            }
                            placeholder="Contoh: Minimal 1 tahun pengalaman"
                            className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-900 outline-none focus:border-blue-500"
                          />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* STEP 2: Tulis & Preview Hasil AI Job Decomposer (Bisa Edit & Minta Revisi AI) */}
            {wizardStep === 2 && (
              <div className="mt-7 space-y-6">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <span className="inline-flex items-center rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-600">
                      Hasil AI Job Decomposer
                    </span>
                    <h2 className="font-display mt-2 text-xl font-bold text-slate-900">
                      Role &amp; Kualifikasi yang Disusun AI
                    </h2>
                    <p className="mt-1 text-sm text-slate-500">
                      Tinjau, edit langsung per kartu, atau minta AI merevisi
                      hasilnya sebelum diterbitkan.
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={handleAddManualRole}
                    className="cursor-pointer rounded-full border border-blue-200 bg-white px-4 py-2 text-xs font-semibold text-blue-600 transition-colors hover:bg-blue-50"
                  >
                    + Tambah Role Manual
                  </button>
                </div>

                {/* Kolom Instruksi Revisi ke AI */}
                <form
                  onSubmit={handleAiRevise}
                  className="rounded-2xl border border-blue-100 bg-blue-50/60 p-4"
                >
                  <label
                    htmlFor="ai-revise-input"
                    className="block text-xs font-bold text-slate-800"
                  >
                    Ada revisi? Beri tahu AI untuk menyesuaikan hasil di bawah
                  </label>
                  <div className="mt-2 flex flex-col gap-2 sm:flex-row">
                    <input
                      id="ai-revise-input"
                      type="text"
                      value={aiRevisionPrompt}
                      onChange={(e) => setAiRevisionPrompt(e.target.value)}
                      placeholder="Contoh: Tambahkan role QA Engineer, atau ubah kualifikasi Backend jadi Go & PostgreSQL..."
                      className="flex-1 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none sm:text-sm"
                    />
                    <button
                      type="submit"
                      className="cursor-pointer rounded-xl bg-blue-600 px-5 py-2.5 text-xs font-semibold text-white shadow-sm shadow-blue-600/20 transition-colors hover:bg-blue-700"
                    >
                      Revisi dengan AI
                    </button>
                  </div>
                  {aiRevisionNote && (
                    <p className="mt-2 text-xs font-medium text-blue-700">
                      {aiRevisionNote}
                    </p>
                  )}
                </form>

                {/* Grid Role Cards (Bisa Edit via Modal & Hapus dengan Alert) */}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  {roles.map((role) => (
                    <div
                      key={role.id}
                      className="flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-white p-5 transition-colors hover:border-blue-200"
                    >
                      <div>
                        <div className="flex items-start justify-between gap-3">
                          <h3 className="font-display text-base font-bold text-slate-900">
                            {role.title}
                          </h3>
                          <div className="flex shrink-0 items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => setEditingRoleId(role.id)}
                              aria-label={`Edit ${role.title}`}
                              className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-blue-200 bg-blue-50 px-2.5 py-1.5 text-xs font-semibold text-blue-700 transition-colors hover:bg-blue-600 hover:text-white"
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
                              <span>Edit</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => setRoleToDelete(role)}
                              aria-label={`Hapus ${role.title}`}
                              className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1.5 text-xs font-semibold text-rose-600 transition-colors hover:bg-rose-600 hover:text-white"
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
                                <polyline points="3 6 5 6 21 6" />
                                <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                              </svg>
                              <span>Hapus</span>
                            </button>
                          </div>
                        </div>

                        {role.estimatedSalary && (
                          <div className="mt-2.5 inline-flex items-center gap-1.5 rounded-xl border border-emerald-200/80 bg-emerald-50/80 px-3 py-1 text-xs font-semibold text-emerald-700">
                            <svg
                              viewBox="0 0 24 24"
                              fill="none"
                              className="h-3.5 w-3.5 shrink-0 text-emerald-600"
                              stroke="currentColor"
                              strokeWidth="2"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              aria-hidden="true"
                            >
                              <rect x="2" y="6" width="20" height="12" rx="2" />
                              <circle cx="12" cy="12" r="2.5" />
                            </svg>
                            <span>{role.estimatedSalary}</span>
                          </div>
                        )}

                        <p className="mt-2.5 text-xs leading-relaxed text-slate-500">
                          {role.summary}
                        </p>

                        <p className="mt-3 text-xs font-bold text-slate-800">
                          Tanggung Jawab
                        </p>
                        <ul className="mt-1 space-y-1 text-xs text-slate-600">
                          {role.responsibilities
                            .filter((item) => item.trim())
                            .map((item, i) => (
                              <li
                                key={`${role.id}-resp-${i}`}
                                className="flex items-start gap-2"
                              >
                                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-blue-600" />
                                <span>{item}</span>
                              </li>
                            ))}
                        </ul>

                        <p className="mt-3 text-xs font-bold text-slate-800">
                          Kualifikasi
                        </p>
                        <ul className="mt-1 space-y-1 text-xs text-slate-600">
                          {role.qualifications
                            .filter((item) => item.trim())
                            .map((item, i) => (
                              <li
                                key={`${role.id}-qual-${i}`}
                                className="flex items-start gap-2"
                              >
                                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-slate-400" />
                                <span>{item}</span>
                              </li>
                            ))}
                        </ul>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* STEP 3: Kelola & Siap Terbit */}
            {wizardStep === 3 && (
              <div className="mt-7 space-y-5">
                <div>
                  <h2 className="font-display text-xl font-bold text-slate-900">
                    Tinjau &amp; Kelola Publikasi
                  </h2>
                  <p className="mt-1 text-sm text-slate-500">
                    Pastikan seluruh detail klasifikasi dan role AI sudah sesuai.
                  </p>
                </div>

                <div className="rounded-2xl border border-slate-200/80 bg-slate-50/50 p-6 text-sm">
                  <dl className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div>
                      <dt className="text-xs text-slate-500">Posisi / Proyek</dt>
                      <dd className="font-semibold text-slate-900">
                        {displayTitle}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs text-slate-500">Lokasi</dt>
                      <dd className="font-semibold text-slate-900">
                        {displayLocation} ({workplaceOption})
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs text-slate-500">Tipe &amp; Gaji</dt>
                      <dd className="font-semibold text-slate-900">
                        {workType} ·{" "}
                        {showPay
                          ? `${currency} ${payMin || "5.500.000"} – ${payMax || "6.000.000"} (${payType})`
                          : "Gaji disembunyikan"}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs text-slate-500">
                        Pertanyaan &amp; Role AI
                      </dt>
                      <dd className="font-semibold text-blue-600">
                        {roles.length} Posisi · {questions.length} Pertanyaan
                        Pelamar
                      </dd>
                    </div>
                  </dl>
                </div>
              </div>
            )}

            {submitError && (
              <div
                role="alert"
                className="mt-6 rounded-2xl border border-red-100 bg-red-50 px-4 py-3 text-xs font-medium text-red-600"
              >
                {submitError}
              </div>
            )}

            {/* Bottom Wizard Bar: Kembali, Simpan Draf, Lanjut */}
            <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-slate-100 pt-6">
              <button
                type="button"
                onClick={() => {
                  if (wizardStep === 0) {
                    setStep("form");
                  } else {
                    setWizardStep((s) => Math.max(0, s - 1));
                  }
                }}
                className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-slate-100 px-5 py-2.5 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-200"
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
                <span>Kembali</span>
              </button>

              <div className="flex items-center gap-4">
                <button
                  type="button"
                  onClick={() => void saveJob("DRAFT")}
                  disabled={submitting}
                  className="cursor-pointer text-xs font-semibold text-slate-600 hover:text-blue-600 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {draftSaved ? "Draf tersimpan ✓" : "Simpan draf"}
                </button>

                {wizardStep < WIZARD_STEPS.length - 1 ? (
                  <button
                    type="button"
                    onClick={() =>
                      setWizardStep((s) =>
                        Math.min(WIZARD_STEPS.length - 1, s + 1)
                      )
                    }
                    className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-blue-600 px-6 py-2.5 text-sm font-semibold text-white shadow-md shadow-blue-600/20 transition-all hover:bg-blue-700"
                  >
                    <span>Lanjut</span>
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
                ) : (
                  <button
                    type="button"
                    onClick={() => void saveJob("PUBLISHED")}
                    disabled={submitting}
                    className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-blue-600 px-6 py-2.5 text-sm font-semibold text-white shadow-md shadow-blue-600/20 transition-all hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-70"
                  >
                    <span>
                      {submitting ? "Menerbitkan..." : "Terbitkan Lowongan"}
                    </span>
                  </button>
                )}
              </div>
            </div>
          </div>
        )}

      </main>

      {/* Jendela Pop-up: Lowongan Berhasil Diterbitkan + Animasi SVG Centang */}
      {publishedModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="published-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-sm"
        >
          <div className="relative w-full max-w-lg rounded-3xl border border-slate-200/80 bg-white p-8 text-center shadow-[0_24px_70px_rgba(15,23,42,0.24)] sm:p-10">
            <style>{`
              @keyframes kerivaCircleDraw {
                0% { stroke-dashoffset: 166; }
                100% { stroke-dashoffset: 0; }
              }
              @keyframes kerivaCheckDraw {
                0% { stroke-dashoffset: 48; }
                100% { stroke-dashoffset: 0; }
              }
              @keyframes kerivaPopScale {
                0%, 100% { transform: scale(1); }
                50% { transform: scale(1.06); }
              }
              .keriva-check-svg {
                animation: kerivaPopScale 0.45s ease-in-out 0.75s both;
              }
              .keriva-check-circle {
                stroke-dasharray: 166;
                stroke-dashoffset: 166;
                animation: kerivaCircleDraw 0.6s cubic-bezier(0.65, 0, 0.45, 1) forwards;
              }
              .keriva-check-tick {
                stroke-dasharray: 48;
                stroke-dashoffset: 48;
                animation: kerivaCheckDraw 0.35s cubic-bezier(0.65, 0, 0.45, 1) 0.55s forwards;
              }
            `}</style>

            <div className="relative mx-auto flex h-20 w-20 items-center justify-center">
              <span
                aria-hidden="true"
                className="absolute inset-0 animate-ping rounded-full bg-blue-400/25"
              />
              <svg
                viewBox="0 0 56 56"
                fill="none"
                className="keriva-check-svg relative h-20 w-20"
                aria-hidden="true"
              >
                <circle
                  cx="28"
                  cy="28"
                  r="25"
                  className="fill-blue-600/10"
                />
                <circle
                  cx="28"
                  cy="28"
                  r="23"
                  stroke="#2563EB"
                  strokeWidth="3"
                  strokeLinecap="round"
                  className="keriva-check-circle"
                />
                <path
                  d="M18 28.5L25 35.5L39 21.5"
                  stroke="#2563EB"
                  strokeWidth="3.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="keriva-check-tick"
                />
              </svg>
            </div>

            <h2
              id="published-modal-title"
              className="font-display mt-5 text-2xl font-bold text-slate-900"
            >
              Lowongan Berhasil Diterbitkan!
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              AI Talent Matching sedang mencocokkan posisi yang kamu terbitkan
              dengan kandidat terbaik di Keriva.
            </p>

            <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-center">
              <Link
                href="/perusahaan/dashboard"
                className="inline-flex items-center justify-center whitespace-nowrap rounded-full bg-blue-600 px-6 py-3 text-xs font-semibold text-white shadow-sm shadow-blue-600/25 transition-all hover:bg-blue-700 active:scale-95"
              >
                Buka Dashboard Perusahaan
              </Link>
              <button
                type="button"
                onClick={() => {
                  setPublishedModalOpen(false);
                  setJobTitle("");
                  setLocation("");
                  setIdealPrompt("");
                  setAttachedFile(null);
                  setDraftSaved(false);
                  setSavedDraftIds([]);
                  setSubmitError(null);
                  setWizardStep(0);
                  setStep("form");
                }}
                className="inline-flex cursor-pointer items-center justify-center whitespace-nowrap rounded-full border border-slate-200 bg-white px-6 py-3 text-xs font-semibold text-slate-700 transition-all hover:border-blue-300 hover:text-blue-600 active:scale-95"
              >
                Buat Lowongan Lain
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal Edit Role (Rapi & Lega) */}
      {(() => {
        const editingRole = roles.find((r) => r.id === editingRoleId);
        if (!editingRole) return null;
        return (
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="edit-role-modal-title"
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-sm"
          >
            <div className="w-full max-w-2xl overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-2xl">
              <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
                <div>
                  <h2
                    id="edit-role-modal-title"
                    className="font-display text-lg font-bold text-slate-900"
                  >
                    Edit Detail Role
                  </h2>
                  <p className="mt-0.5 text-xs text-slate-500">
                    Sesuaikan nama posisi, estimasi gaji, tanggung jawab, dan
                    kualifikasi.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setEditingRoleId(null)}
                  aria-label="Tutup modal edit"
                  className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                >
                  ✕
                </button>
              </div>

              <div className="max-h-[75vh] space-y-4 overflow-y-auto p-6">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                      Nama Posisi / Role
                    </label>
                    <input
                      type="text"
                      value={editingRole.title}
                      onChange={(e) =>
                        setRoles((prev) =>
                          prev.map((r) =>
                            r.id === editingRole.id
                              ? { ...r, title: e.target.value }
                              : r
                          )
                        )
                      }
                      className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm font-semibold text-slate-900 outline-none focus:border-blue-500"
                    />
                  </div>

                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                      Estimasi Gaji
                    </label>
                    <input
                      type="text"
                      value={editingRole.estimatedSalary ?? ""}
                      onChange={(e) =>
                        setRoles((prev) =>
                          prev.map((r) =>
                            r.id === editingRole.id
                              ? { ...r, estimatedSalary: e.target.value }
                              : r
                          )
                        )
                      }
                      placeholder="Contoh: Rp 6.000.000 – Rp 10.000.000 / bulan"
                      className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-blue-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                    Ringkasan Posisi
                  </label>
                  <textarea
                    rows={3}
                    value={editingRole.summary}
                    onChange={(e) =>
                      setRoles((prev) =>
                        prev.map((r) =>
                          r.id === editingRole.id
                            ? { ...r, summary: e.target.value }
                            : r
                        )
                      )
                    }
                    className="w-full rounded-xl border border-slate-200 p-3.5 text-sm leading-relaxed text-slate-800 outline-none focus:border-blue-500"
                  />
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                      Tanggung Jawab (1 baris = 1 poin)
                    </label>
                    <textarea
                      rows={5}
                      value={editingRole.responsibilities.join("\n")}
                      onChange={(e) =>
                        setRoles((prev) =>
                          prev.map((r) =>
                            r.id === editingRole.id
                              ? {
                                  ...r,
                                  responsibilities: e.target.value.split("\n"),
                                }
                              : r
                          )
                        )
                      }
                      className="w-full rounded-xl border border-slate-200 p-3.5 text-xs leading-relaxed text-slate-800 outline-none focus:border-blue-500"
                    />
                  </div>

                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                      Kualifikasi (1 baris = 1 poin)
                    </label>
                    <textarea
                      rows={5}
                      value={editingRole.qualifications.join("\n")}
                      onChange={(e) =>
                        setRoles((prev) =>
                          prev.map((r) =>
                            r.id === editingRole.id
                              ? {
                                  ...r,
                                  qualifications: e.target.value.split("\n"),
                                }
                              : r
                          )
                        )
                      }
                      className="w-full rounded-xl border border-slate-200 p-3.5 text-xs leading-relaxed text-slate-800 outline-none focus:border-blue-500"
                    />
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 border-t border-slate-100 px-6 py-4">
                <button
                  type="button"
                  onClick={() => setEditingRoleId(null)}
                  className="cursor-pointer rounded-xl bg-blue-600 px-6 py-2.5 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-blue-700"
                >
                  Simpan Perubahan
                </button>
              </div>
            </div>
          </div>
        );
      })()}

      <AlertDialog
        open={draftAlertOpen}
        variant="success"
        title="Draf Lowongan Tersimpan!"
        description="Draf lowongan Anda telah disimpan ke database dan dapat dilanjutkan atau diterbitkan kapan saja dari menu Lowongan Saya."
        onConfirm={() => setDraftAlertOpen(false)}
      />

      <AlertDialog
        open={roleToDelete !== null}
        variant="delete"
        title="Hapus Role?"
        description={`Role "${roleToDelete?.title ?? ""}" akan dihapus dari daftar posisi.`}
        confirmLabel="Ya, Hapus"
        onCancel={() => setRoleToDelete(null)}
        onConfirm={() => {
          if (roleToDelete) {
            setRoles((prev) => prev.filter((r) => r.id !== roleToDelete.id));
          }
          setRoleToDelete(null);
        }}
      />
    </div>
  );
}
