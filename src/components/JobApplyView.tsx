"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { AlertDialog } from "@/components/AlertDialog";
import { Footer } from "@/components/Footer";
import { Navbar } from "@/components/Navbar";

export type JobApplyData = {
  id: string;
  title: string;
  company: string;
  logoUrl: string | null;
};

const APPLY_STEPS = [
  { id: 0, label: "Pilih dokumen" },
  { id: 1, label: "Jawab pertanyaan perusahaan" },
  { id: 2, label: "Perbarui Profil Keriva" },
  { id: 3, label: "Review dan kirim" },
] as const;

type ApplyQuestion = {
  id: string;
  question: string;
  required: boolean;
  type: "radio" | "select" | "text";
  options?: string[];
  placeholder?: string;
};

const SCREENING_QUESTIONS: ApplyQuestion[] = [
  {
    id: "q-work-right",
    question: "Apakah Anda memiliki hak bekerja penuh tanpa batasan di Indonesia?",
    required: true,
    type: "radio",
    options: [
      "Ya, saya WNI / memiliki izin kerja penuh",
      "Tidak, memerlukan sponsor visa kerja",
    ],
  },
  {
    id: "q-experience",
    question: "Berapa tahun pengalaman relevan Anda di posisi ini?",
    required: true,
    type: "select",
    options: [
      "Kurang dari 1 tahun",
      "1 – 2 tahun",
      "3 – 5 tahun",
      "Lebih dari 5 tahun",
    ],
  },
  {
    id: "q-salary",
    question: "Berapa ekspektasi gaji bulanan Anda (IDR)?",
    required: false,
    type: "text",
    placeholder: "Contoh: Rp 8.000.000 / bulan",
  },
  {
    id: "q-notice",
    question: "Kapan Anda siap mulai bekerja jika dinyatakan lolos?",
    required: true,
    type: "select",
    options: [
      "Segera / Secepatnya",
      "2 minggu setelah penawaran",
      "1 bulan (Notice period)",
    ],
  },
];

export function JobApplyView({
  job,
  fromSource,
}: {
  job: JobApplyData;
  fromSource?: string;
}) {
  const router = useRouter();
  const detailHref = fromSource
    ? `/lowongan/${job.id}?from=${encodeURIComponent(fromSource)}`
    : `/lowongan/${job.id}`;
  const [step, setStep] = useState(0);

  // Identitas pelamar (disinkronkan dengan akun login)
  const [applicantName, setApplicantName] = useState("");
  const [applicantEmail, setApplicantEmail] = useState("");
  const [applicantLocation, setApplicantLocation] = useState("");
  const [applicantPhone, setApplicantPhone] = useState("");
  const [applicantAvatarUrl, setApplicantAvatarUrl] = useState<string | null>(
    null
  );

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
              profile?: {
                location?: string | null;
                phone?: string | null;
                avatarUrl?: string | null;
              } | null;
            } | null;
          } | null
        ) => {
          if (!active || !data?.user) return;
          if (data.user.name) setApplicantName(data.user.name);
          if (data.user.email) setApplicantEmail(data.user.email);
          if (data.user.profile?.location)
            setApplicantLocation(data.user.profile.location);
          if (data.user.profile?.phone)
            setApplicantPhone(data.user.profile.phone);
          if (data.user.profile?.avatarUrl)
            setApplicantAvatarUrl(data.user.profile.avatarUrl);
        }
      )
      .catch(() => undefined);
    return () => {
      active = false;
    };
  }, []);

  // Step 0: CV (Wajib) & Surat Lamaran (Opsional)
  const [cvSource, setCvSource] = useState<"saved" | "upload">("saved");
  const [uploadedCvName, setUploadedCvName] = useState("");
  const [coverLetterMode, setCoverLetterMode] = useState<
    "write" | "upload" | "none"
  >("none");
  const [coverLetterText, setCoverLetterText] = useState("");
  const [uploadedCoverName, setUploadedCoverName] = useState("");

  // Step 1: Jawaban Pertanyaan Perusahaan
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [stepError, setStepError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [successOpen, setSuccessOpen] = useState(false);

  const initials =
    applicantName
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((w) => w[0]?.toUpperCase() ?? "")
      .join("") || "U";

  const cvFileBase = `CV_ATS_${(applicantName.trim() || "Pelamar").replace(
    /\s+/g,
    "_"
  )}.pdf`;

  const selectedCvLabel = cvSource === "saved" ? cvFileBase : uploadedCvName;

  /** Mengirim lamaran ke database melalui API. */
  const handleSubmit = async () => {
    setStepError(null);
    setSubmitting(true);
    try {
      const res = await fetch("/api/applications", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          jobId: job.id,
          coverLetter:
            coverLetterMode === "write"
              ? coverLetterText.trim() || null
              : null,
          cvFileName: selectedCvLabel.trim() || null,
          answers: SCREENING_QUESTIONS.map((qItem, idx) => ({
            questionId: qItem.id,
            question: qItem.question,
            answer: (answers[qItem.id] ?? "").trim(),
            sortOrder: idx,
          })),
        }),
      });
      const data = (await res.json().catch(() => null)) as
        | { error?: string }
        | null;
      if (!res.ok) {
        setStepError(
          data?.error ?? "Gagal mengirim lamaran. Silakan coba lagi."
        );
        return;
      }
      setSuccessOpen(true);
    } catch {
      setStepError("Terjadi kesalahan jaringan. Silakan coba lagi.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleNextStep = () => {
    setStepError(null);

    if (step === 0) {
      if (cvSource === "upload" && !uploadedCvName) {
        setStepError(
          "CV wajib dilampirkan. Silakan unggah file CV Anda atau pilih CV Profil Keriva."
        );
        return;
      }
    }

    if (step === 1) {
      const missing = SCREENING_QUESTIONS.find(
        (q) => q.required && !(answers[q.id] ?? "").trim()
      );
      if (missing) {
        setStepError(
          `Harap jawab pertanyaan wajib: "${missing.question}"`
        );
        return;
      }
    }

    setStep((prev) => Math.min(APPLY_STEPS.length - 1, prev + 1));
  };

  return (
    <div className="min-h-screen bg-slate-50/60 text-slate-900">
      <Navbar />

      <main className="mx-auto max-w-3xl px-4 pt-28 pb-20 sm:px-6 sm:pt-32">
        {/* Header Info Lowongan yang Dilamar */}
        <div className="flex items-start gap-4">
          <div className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
            {job.logoUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={job.logoUrl}
                alt={`Logo ${job.company}`}
                className="h-full w-full object-cover"
              />
            ) : (
              <svg
                viewBox="0 0 24 24"
                fill="none"
                className="h-8 w-8 text-slate-400"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M3 21h18" />
                <path d="M5 21V5a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v16" />
                <path d="M15 21V9a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v12" />
                <path d="M9 7h1M9 11h1M9 15h1" />
              </svg>
            )}
          </div>
          <div>
            <p className="text-xs font-medium text-slate-500">Melamar untuk</p>
            <h1 className="font-display text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
              {job.title}
            </h1>
            <p className="text-sm font-medium text-slate-700">{job.company}</p>
            <Link
              href={detailHref}
              className="mt-1 inline-block text-xs font-semibold text-blue-600 underline underline-offset-4 hover:text-blue-700"
            >
              Lihat deskripsi pekerjaan
            </Link>
          </div>
        </div>

        {/* 4-Step Horizontal Stepper */}
        <nav
          aria-label="Tahapan melamar pekerjaan"
          className="mt-8 grid grid-cols-4 gap-3 sm:gap-6"
        >
          {APPLY_STEPS.map((item, idx) => {
            const isActive = step === item.id;
            const isDone = step > item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  if (item.id <= step) {
                    setStepError(null);
                    setStep(item.id);
                  }
                }}
                className="group flex cursor-pointer flex-col items-start text-left"
              >
                <div className="flex w-full items-center">
                  <span
                    className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 text-[11px] font-bold transition-colors ${
                      isActive
                        ? "border-blue-600 bg-white text-blue-600 ring-4 ring-blue-100"
                        : isDone
                          ? "border-blue-600 bg-blue-600 text-white"
                          : "border-slate-300 bg-white text-slate-400"
                    }`}
                  >
                    {isDone ? "✓" : ""}
                  </span>
                  {idx < APPLY_STEPS.length - 1 && (
                    <span
                      className={`ml-2 h-[2px] flex-1 ${
                        isDone ? "bg-blue-600" : "bg-slate-200"
                      }`}
                    />
                  )}
                </div>
                <span
                  className={`mt-2.5 pr-2 text-[11px] leading-snug sm:text-xs ${
                    isActive
                      ? "font-bold text-slate-900"
                      : isDone
                        ? "font-semibold text-blue-700"
                        : "font-medium text-slate-400"
                  }`}
                >
                  {item.label}
                </span>
              </button>
            );
          })}
        </nav>

        {/* Kartu Ringkasan Pelamar (Tema Biru Keriva) */}
        <section className="relative mt-7 overflow-hidden rounded-2xl bg-gradient-to-r from-blue-900 via-blue-700 to-sky-500 p-5 text-white shadow-md shadow-blue-900/10 sm:p-6">
          <div className="relative z-10 flex items-start justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-2xl border-2 border-white/40 bg-white/15 font-display text-lg font-bold text-white backdrop-blur-sm">
                {applicantAvatarUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={applicantAvatarUrl}
                    alt={`Foto ${applicantName || "Pelamar"}`}
                    className="h-full w-full object-cover"
                    onError={() => setApplicantAvatarUrl(null)}
                  />
                ) : (
                  initials
                )}
              </div>
              <div>
                <h2 className="font-display text-lg font-bold">
                  {applicantName}
                </h2>
                <div className="mt-1 space-y-0.5 text-xs text-blue-100">
                  {applicantLocation && <p>{applicantLocation}</p>}
                  {applicantPhone && <p>{applicantPhone}</p>}
                  <p>{applicantEmail}</p>
                </div>
              </div>
            </div>

            <Link
              href="/profil"
              aria-label="Edit profil pelamar"
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white/15 text-white transition-colors hover:bg-white/25"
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
            </Link>
          </div>
        </section>

        {/* STEP 0: Pilih Dokumen (CV Wajib, Surat Lamaran Opsional) */}
        {step === 0 && (
          <div className="mt-8 space-y-8">
            {/* Bagian Resumé / CV (WAJIB) */}
            <section>
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <h3 className="font-display text-base font-bold text-slate-900">
                    Resumé / CV
                  </h3>
                  <span className="rounded-full bg-blue-50 px-2.5 py-0.5 text-[11px] font-bold text-blue-700">
                    Wajib
                  </span>
                </div>

                <label className="cursor-pointer text-xs font-semibold text-blue-600 hover:underline">
                  Unggah baru
                  <input
                    type="file"
                    accept=".pdf,.doc,.docx"
                    className="hidden"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) {
                        setUploadedCvName(file.name);
                        setCvSource("upload");
                        setStepError(null);
                      }
                    }}
                  />
                </label>
              </div>

              <div className="mt-3 space-y-3">
                {/* Opsi 1: CV Profil / ATS Keriva */}
                <label
                  className={`flex cursor-pointer items-start gap-3 rounded-2xl border bg-white p-4 transition-all ${
                    cvSource === "saved"
                      ? "border-blue-600 ring-2 ring-blue-600/15"
                      : "border-slate-200 hover:border-blue-200"
                  }`}
                >
                  <input
                    type="radio"
                    name="cv-source"
                    checked={cvSource === "saved"}
                    onChange={() => {
                      setCvSource("saved");
                      setStepError(null);
                    }}
                    className="mt-1 h-4 w-4 text-blue-600 focus:ring-blue-500"
                  />
                  <div className="min-w-0 flex-1">
                    <span className="inline-block rounded-md bg-slate-100 px-2 py-0.5 text-[10px] font-bold text-slate-700">
                      Utama
                    </span>
                    <p className="mt-1 text-sm font-semibold text-slate-900">
                      {cvFileBase}
                    </p>
                    <p className="mt-0.5 text-xs text-slate-400">
                      Tersinkronisasi dengan Profil &amp; ATS CV Generator Keriva
                    </p>
                  </div>
                </label>

                {/* Opsi 2: Unggah File CV Sendiri */}
                <label
                  className={`flex cursor-pointer items-start gap-3 rounded-2xl border bg-white p-4 transition-all ${
                    cvSource === "upload"
                      ? "border-blue-600 ring-2 ring-blue-600/15"
                      : "border-slate-200 hover:border-blue-200"
                  }`}
                >
                  <input
                    type="radio"
                    name="cv-source"
                    checked={cvSource === "upload"}
                    onChange={() => setCvSource("upload")}
                    className="mt-1 h-4 w-4 text-blue-600 focus:ring-blue-500"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold text-slate-900">
                      Unggah berkas CV (PDF / DOCX)
                    </p>
                    {cvSource === "upload" && (
                      <div className="mt-2.5">
                        <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-dashed border-slate-300 bg-slate-50 px-4 py-2 text-xs font-semibold text-slate-700 hover:border-blue-400 hover:text-blue-600">
                          <span>
                            {uploadedCvName || "Pilih file CV dari perangkat..."}
                          </span>
                          <input
                            type="file"
                            accept=".pdf,.doc,.docx"
                            className="hidden"
                            onChange={(e) => {
                              const file = e.target.files?.[0];
                              if (file) {
                                setUploadedCvName(file.name);
                                setStepError(null);
                              }
                            }}
                          />
                        </label>
                      </div>
                    )}
                  </div>
                </label>
              </div>
            </section>

            {/* Bagian Surat Lamaran (OPSIONAL) */}
            <section>
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <h3 className="font-display text-base font-bold text-slate-900">
                    Surat lamaran
                  </h3>
                  <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-medium text-slate-500">
                    Opsional
                  </span>
                </div>

                <label className="cursor-pointer text-xs font-semibold text-blue-600 hover:underline">
                  Unggah
                  <input
                    type="file"
                    accept=".pdf,.doc,.docx"
                    className="hidden"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) {
                        setUploadedCoverName(file.name);
                        setCoverLetterMode("upload");
                      }
                    }}
                  />
                </label>
              </div>

              <div className="mt-3 space-y-3">
                <label
                  className={`block cursor-pointer rounded-2xl border bg-white p-4 transition-all ${
                    coverLetterMode === "write"
                      ? "border-blue-600 ring-2 ring-blue-600/15"
                      : "border-slate-200 hover:border-blue-200"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <input
                      type="radio"
                      name="cover-letter"
                      checked={coverLetterMode === "write"}
                      onChange={() => setCoverLetterMode("write")}
                      className="h-4 w-4 text-blue-600 focus:ring-blue-500"
                    />
                    <span className="text-sm font-medium text-slate-900">
                      Tulis surat lamaran
                    </span>
                  </div>
                  {coverLetterMode === "write" && (
                    <textarea
                      rows={4}
                      value={coverLetterText}
                      onChange={(e) => setCoverLetterText(e.target.value)}
                      placeholder="Ceritakan secara singkat mengapa Anda cocok untuk posisi ini..."
                      className="mt-3 w-full rounded-xl border border-slate-200 p-3 text-xs leading-relaxed text-slate-900 outline-none focus:border-blue-500"
                    />
                  )}
                </label>

                {coverLetterMode === "upload" && uploadedCoverName && (
                  <div className="flex items-center justify-between rounded-2xl border border-blue-200 bg-blue-50/50 px-4 py-3 text-xs font-semibold text-blue-700">
                    <span>Berkas: {uploadedCoverName}</span>
                    <button
                      type="button"
                      onClick={() => {
                        setUploadedCoverName("");
                        setCoverLetterMode("none");
                      }}
                      className="cursor-pointer text-rose-600 hover:underline"
                    >
                      Hapus
                    </button>
                  </div>
                )}

                <label
                  className={`flex cursor-pointer items-center gap-3 rounded-2xl border bg-white p-4 transition-all ${
                    coverLetterMode === "none"
                      ? "border-blue-600 ring-2 ring-blue-600/15"
                      : "border-slate-200 hover:border-blue-200"
                  }`}
                >
                  <input
                    type="radio"
                    name="cover-letter"
                    checked={coverLetterMode === "none"}
                    onChange={() => setCoverLetterMode("none")}
                    className="h-4 w-4 text-blue-600 focus:ring-blue-500"
                  />
                  <span className="text-sm font-medium text-slate-900">
                    Jangan sertakan surat lamaran
                  </span>
                </label>
              </div>
            </section>
          </div>
        )}

        {/* STEP 1: Jawab Pertanyaan Perusahaan */}
        {step === 1 && (
          <section className="mt-8 space-y-5">
            <div>
              <h3 className="font-display text-lg font-bold text-slate-900">
                Pertanyaan dari {job.company}
              </h3>
              <p className="mt-1 text-xs text-slate-500 sm:text-sm">
                Jawab pertanyaan berikut untuk membantu tim rekrutmen menilai
                kecocokan Anda.
              </p>
            </div>

            <div className="space-y-4">
              {SCREENING_QUESTIONS.map((qItem, idx) => (
                <div
                  key={qItem.id}
                  className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs"
                >
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-bold text-slate-400">
                      #{idx + 1}
                    </span>
                    {qItem.required ? (
                      <span className="rounded-full bg-blue-50 px-2.5 py-0.5 text-[10px] font-bold text-blue-700">
                        Wajib
                      </span>
                    ) : (
                      <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[10px] font-medium text-slate-500">
                        Opsional
                      </span>
                    )}
                  </div>

                  <p className="mt-1.5 text-sm font-semibold text-slate-900">
                    {qItem.question}
                  </p>

                  {qItem.type === "radio" && qItem.options && (
                    <div className="mt-3 space-y-2">
                      {qItem.options.map((opt) => (
                        <label
                          key={opt}
                          className="flex cursor-pointer items-center gap-2.5 rounded-xl border border-slate-200 px-3.5 py-2.5 text-xs font-medium text-slate-700 transition-colors hover:border-blue-300"
                        >
                          <input
                            type="radio"
                            name={qItem.id}
                            checked={answers[qItem.id] === opt}
                            onChange={() =>
                              setAnswers((prev) => ({
                                ...prev,
                                [qItem.id]: opt,
                              }))
                            }
                            className="h-4 w-4 text-blue-600 focus:ring-blue-500"
                          />
                          <span>{opt}</span>
                        </label>
                      ))}
                    </div>
                  )}

                  {qItem.type === "select" && qItem.options && (
                    <select
                      value={answers[qItem.id] ?? ""}
                      onChange={(e) =>
                        setAnswers((prev) => ({
                          ...prev,
                          [qItem.id]: e.target.value,
                        }))
                      }
                      className="mt-3 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs font-medium text-slate-800 outline-none focus:border-blue-500"
                    >
                      <option value="">Pilih jawaban...</option>
                      {qItem.options.map((opt) => (
                        <option key={opt} value={opt}>
                          {opt}
                        </option>
                      ))}
                    </select>
                  )}

                  {qItem.type === "text" && (
                    <input
                      type="text"
                      value={answers[qItem.id] ?? ""}
                      onChange={(e) =>
                        setAnswers((prev) => ({
                          ...prev,
                          [qItem.id]: e.target.value,
                        }))
                      }
                      placeholder={qItem.placeholder}
                      className="mt-3 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-xs text-slate-900 outline-none focus:border-blue-500"
                    />
                  )}
                </div>
              ))}
            </div>
          </section>
        )}

        {/* STEP 2: Perbarui Profil Keriva */}
        {step === 2 && (
          <section className="mt-8 rounded-3xl border border-slate-200/80 bg-white p-6 shadow-xs sm:p-7">
            <h3 className="font-display text-lg font-bold text-slate-900">
              Pastikan Profil Keriva Anda Terbaru
            </h3>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-600 sm:text-sm">
              Perusahaan akan meninjau riwayat karier, pendidikan, sertifikasi,
              dan portofolio proyek dari akun Keriva Anda. Pastikan data profil
              sudah lengkap sebelum mengirim lamaran.
            </p>

            <div className="mt-5 flex flex-wrap gap-3">
              <Link
                href="/profil"
                target="_blank"
                className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-xs font-semibold text-slate-700 transition-colors hover:border-blue-300 hover:text-blue-600"
              >
                <span>Tinjau &amp; Perbarui Profil ↗</span>
              </Link>
              <Link
                href="/buat-cv"
                target="_blank"
                className="inline-flex items-center gap-2 rounded-xl border border-blue-200 bg-blue-50 px-4 py-2.5 text-xs font-semibold text-blue-700 transition-colors hover:bg-blue-100"
              >
                <span>Cek CV ATS Saya ↗</span>
              </Link>
            </div>
          </section>
        )}

        {/* STEP 3: Review dan Kirim */}
        {step === 3 && (
          <section className="mt-8 space-y-5">
            <div className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-xs sm:p-7 space-y-4">
              <h3 className="font-display text-lg font-bold text-slate-900">
                Ringkasan Lamaran
              </h3>

              <div className="grid gap-3 border-t border-slate-100 pt-4 text-xs sm:grid-cols-2">
                <div>
                  <p className="text-slate-400">Posisi yang Dilamar</p>
                  <p className="mt-0.5 font-semibold text-slate-900">
                    {job.title} — {job.company}
                  </p>
                </div>
                <div>
                  <p className="text-slate-400">Resumé / CV (Wajib)</p>
                  <p className="mt-0.5 font-semibold text-blue-700">
                    {selectedCvLabel}
                  </p>
                </div>
                <div>
                  <p className="text-slate-400">Surat Lamaran</p>
                  <p className="mt-0.5 font-semibold text-slate-800">
                    {coverLetterMode === "write" && coverLetterText.trim()
                      ? "Surat lamaran ditulis"
                      : coverLetterMode === "upload" && uploadedCoverName
                        ? uploadedCoverName
                        : "Tidak disertakan"}
                  </p>
                </div>
                <div>
                  <p className="text-slate-400">Pertanyaan Perusahaan</p>
                  <p className="mt-0.5 font-semibold text-emerald-700">
                    {Object.values(answers).filter((v) => v.trim()).length}{" "}
                    pertanyaan terjawab
                  </p>
                </div>
              </div>
            </div>
          </section>
        )}

        {stepError && (
          <div
            role="alert"
            className="mt-5 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-semibold text-rose-700"
          >
            {stepError}
          </div>
        )}

        {/* Footer Navigasi Wizard */}
        <div className="mt-8 flex items-center justify-between gap-3">
          {step > 0 ? (
            <button
              type="button"
              onClick={() => {
                setStepError(null);
                setStep((prev) => Math.max(0, prev - 1));
              }}
              className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50"
            >
              <span>← Kembali</span>
            </button>
          ) : (
            <p className="text-[11px] text-slate-400">
              Jaga diri Anda. Jangan sertakan informasi sensitif dalam dokumen.
            </p>
          )}

          {step < APPLY_STEPS.length - 1 ? (
            <button
              type="button"
              onClick={handleNextStep}
              className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-blue-600 px-6 py-2.5 text-xs font-semibold text-white shadow-sm shadow-blue-600/20 transition-all hover:bg-blue-700 active:scale-95"
            >
              <span>Lanjut →</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={handleSubmit}
              disabled={submitting}
              className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-slate-900 px-6 py-3 text-xs font-semibold text-white shadow-sm transition-all hover:bg-blue-600 active:scale-95 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <span>{submitting ? "Mengirim..." : "Kirim Lamaran"}</span>
            </button>
          )}
        </div>
      </main>

      <Footer />

      <AlertDialog
        open={successOpen}
        variant="success"
        title="Lamaran Berhasil Dikirim!"
        description={`Lamaran Anda untuk posisi ${job.title} di ${job.company} telah dikirim beserta CV ${selectedCvLabel}.`}
        confirmLabel="Kembali ke Lowongan"
        onConfirm={() => {
          setSuccessOpen(false);
          router.push(detailHref);
        }}
      />
    </div>
  );
}
