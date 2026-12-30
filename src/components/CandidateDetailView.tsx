"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { CompanySidebar } from "@/components/CompanySidebar";
import {
  CANDIDATE_STATUS_FLOW,
  type CandidateProfile,
  type CandidateStatus,
} from "@/data/companyCandidates";

export function CandidateDetailView({
  applicationId,
  initialCandidate,
}: {
  applicationId?: string;
  initialCandidate?: CandidateProfile;
}) {
  const [candidate, setCandidate] = useState<CandidateProfile | null>(
    initialCandidate ?? null
  );
  const [loading, setLoading] = useState(!initialCandidate);
  const [error, setError] = useState<string | null>(null);
  const [status, setStatus] = useState<CandidateStatus>(
    initialCandidate?.status ?? "Baru Masuk"
  );
  const [updatingStatus, setUpdatingStatus] = useState(false);
  const [previewCert, setPreviewCert] = useState<{
    title: string;
    issuer: string;
    year: string;
    image: string;
  } | null>(null);
  const [showCvModal, setShowCvModal] = useState(false);
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    if (!applicationId || initialCandidate) return;
    let active = true;
    async function loadDetail() {
      try {
        setLoading(true);
        setError(null);
        const res = await fetch(`/api/applications/${applicationId}`, {
          cache: "no-store",
        });
        const data = (await res.json().catch(() => null)) as {
          candidate?: CandidateProfile;
          error?: string;
        } | null;
        if (!res.ok) {
          throw new Error(data?.error || "Gagal memuat detail pelamar.");
        }
        if (!data?.candidate) {
          throw new Error("Data pelamar tidak ditemukan.");
        }
        if (active) {
          setCandidate(data.candidate);
          setStatus(data.candidate.status);
        }
      } catch (err) {
        if (active) {
          setError(
            err instanceof Error ? err.message : "Gagal memuat detail pelamar."
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    }
    loadDetail();
    return () => {
      active = false;
    };
  }, [applicationId, initialCandidate]);

  const handleStatusChange = async (nextStatus: CandidateStatus) => {
    const prevStatus = status;
    setStatus(nextStatus);
    if (!applicationId || initialCandidate) return;

    try {
      setUpdatingStatus(true);
      const res = await fetch(`/api/applications/${applicationId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: nextStatus }),
      });
      if (!res.ok) {
        throw new Error("Gagal memperbarui status.");
      }
    } catch {
      setStatus(prevStatus);
    } finally {
      setUpdatingStatus(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-screen bg-slate-50/70 text-slate-900">
        <CompanySidebar />
        <div className="flex-1 px-4 py-6 sm:px-8 lg:px-10 lg:py-8">
          <div className="animate-pulse space-y-5">
            <div className="h-9 w-56 rounded-full bg-slate-200" />
            <div className="h-32 rounded-3xl bg-white p-6" />
            <div className="h-64 rounded-3xl bg-white p-6" />
          </div>
        </div>
      </div>
    );
  }

  if (error || !candidate) {
    return (
      <div className="flex min-h-screen bg-slate-50/70 text-slate-900">
        <CompanySidebar />
        <div className="flex-1 px-4 py-6 sm:px-8 lg:px-10 lg:py-8">
          <div className="rounded-3xl border border-red-200 bg-white p-8 text-center">
            <p className="text-sm font-semibold text-red-600">
              {error || "Data pelamar tidak ditemukan."}
            </p>
            <Link
              href="/perusahaan/kandidat"
              className="mt-4 inline-flex items-center rounded-full bg-blue-600 px-5 py-2 text-xs font-semibold text-white hover:bg-blue-700"
            >
              Kembali ke Kandidat &amp; Pelamar
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-slate-50/70 text-slate-900">
      <CompanySidebar />

      <div className="flex-1 px-4 py-6 sm:px-8 lg:px-10 lg:py-8">
        {/* Top Back Button */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <Link
            href="/perusahaan/kandidat"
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
            <span>Kembali ke Kandidat &amp; Pelamar</span>
          </Link>

          {(status === "Siap Diundang" || status === "Diundang") && (
            <Link
              href="/perusahaan/undangan-ai"
              className="inline-flex items-center gap-2 rounded-full bg-blue-600 px-5 py-2 text-xs font-semibold text-white shadow-sm shadow-blue-600/20 hover:bg-blue-700"
            >
              <span>Kelola di Undangan AI →</span>
            </Link>
          )}
        </div>

        {/* Status Pipeline Switcher Card */}
        <section className="mt-5 rounded-3xl border border-slate-200/80 bg-white p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-display text-sm font-bold text-slate-900">
                Status Tahap Seleksi
              </h2>
              <p className="mt-0.5 text-xs text-slate-500">
                Pilih <strong>Siap Diundang</strong> untuk memasukkan kandidat
                ini ke antrean <strong>Undangan AI</strong>.
              </p>
            </div>
            <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-bold text-blue-700">
              {candidate.matchScore}% Match AI
            </span>
          </div>

          <div className="mt-4 flex flex-wrap gap-2">
            {CANDIDATE_STATUS_FLOW.map((stepStatus, idx) => {
              const active = status === stepStatus;
              return (
                <button
                  key={stepStatus}
                  type="button"
                  disabled={updatingStatus}
                  onClick={() => handleStatusChange(stepStatus)}
                  className={`cursor-pointer rounded-full border px-4 py-1.5 text-xs font-semibold transition-all disabled:opacity-60 ${
                    active
                      ? stepStatus === "Ditolak"
                        ? "border-red-600 bg-red-600 text-white"
                        : stepStatus === "Diterima"
                          ? "border-emerald-600 bg-emerald-600 text-white"
                          : "border-blue-600 bg-blue-600 text-white shadow-sm"
                      : "border-slate-200 bg-white text-slate-600 hover:border-blue-300 hover:text-blue-600"
                  }`}
                >
                  {idx + 1}. {stepStatus}
                </button>
              );
            })}
          </div>

          {candidate.invitationStatus &&
            candidate.invitationStatus !== "Perlu Persetujuan" && (
              <div
                className={`mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border px-3.5 py-2.5 text-xs ${
                  candidate.invitationStatus === "Diterima"
                    ? "border-emerald-200/80 bg-emerald-50/60 text-emerald-900"
                    : candidate.invitationStatus === "Ditolak"
                      ? "border-rose-200/80 bg-rose-50/60 text-rose-900"
                      : "border-amber-200/80 bg-amber-50/60 text-amber-900"
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <span
                    className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full ${
                      candidate.invitationStatus === "Diterima"
                        ? "bg-emerald-600 text-white"
                        : candidate.invitationStatus === "Ditolak"
                          ? "bg-rose-600 text-white"
                          : "bg-amber-500 text-white"
                    }`}
                  >
                    {candidate.invitationStatus === "Diterima" ? (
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
                    ) : candidate.invitationStatus === "Ditolak" ? (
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
                        <line x1="18" y1="6" x2="6" y2="18" />
                        <line x1="6" y1="6" x2="18" y2="18" />
                      </svg>
                    ) : (
                      <span className="h-1.5 w-1.5 rounded-full bg-white" />
                    )}
                  </span>
                  <span className="font-semibold">
                    {candidate.invitationStatus === "Diterima"
                      ? "Undangan Diterima Kandidat"
                      : candidate.invitationStatus === "Ditolak"
                        ? "Undangan Ditolak Kandidat"
                        : "Menunggu Konfirmasi Kandidat"}
                  </span>
                </div>

                {candidate.invitationSchedule && (
                  <span className="inline-flex items-center gap-1.5 rounded-lg border border-black/5 bg-white/80 px-2.5 py-1 text-[11px] font-medium text-slate-700 tabular-nums">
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
                      <rect x="3" y="4" width="18" height="18" rx="2" />
                      <line x1="16" y1="2" x2="16" y2="6" />
                      <line x1="8" y1="2" x2="8" y2="6" />
                      <line x1="3" y1="10" x2="21" y2="10" />
                    </svg>
                    {candidate.invitationSchedule.replace(
                      /^(\d{4})-(\d{2})-(\d{2})/,
                      (_, y, m, d) =>
                        new Date(
                          Number(y),
                          Number(m) - 1,
                          Number(d)
                        ).toLocaleDateString("id-ID", {
                          day: "numeric",
                          month: "short",
                          year: "numeric",
                        })
                    )}
                  </span>
                )}
              </div>
            )}
        </section>

        {/* Profile View Header Card (sama seperti /profil versi read-only) */}
        <section className="mt-6 overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-[0_10px_34px_rgba(15,23,42,0.03)]">
          <div className="relative h-36 w-full overflow-hidden bg-blue-600 sm:h-44">
            <Image
              src="/border2.jpg"
              alt="Banner profil kandidat"
              fill
              priority
              className="object-cover"
            />
          </div>

          <div className="px-6 pb-7 sm:px-8">
            <div className="relative -mt-12 flex h-24 w-24 items-center justify-center overflow-hidden rounded-2xl border-4 border-white bg-blue-50 text-blue-600 shadow-md sm:h-28 sm:w-28">
              {candidate.avatarUrl && !imgFailed ? (
                <Image
                  src={candidate.avatarUrl}
                  alt={candidate.name}
                  width={112}
                  height={112}
                  unoptimized
                  onError={() => setImgFailed(true)}
                  className="h-full w-full object-cover"
                />
              ) : (
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  className="h-10 w-10"
                  stroke="currentColor"
                  strokeWidth="1.9"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                  <circle cx="12" cy="7" r="4" />
                </svg>
              )}
            </div>

            <div className="mt-4">
              <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                {candidate.name}
              </h1>
              <p className="mt-1 text-sm font-medium text-blue-600">
                {candidate.role} · {candidate.experience} pengalaman
              </p>

              <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-slate-500 sm:text-sm">
                <span>{candidate.location}</span>
                <span>{candidate.email}</span>
                <span className="font-medium text-blue-600">
                  CV: {candidate.cvFileName}
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* Full Profile Sections (Read-Only View) */}
        <div className="mt-7 space-y-6">
          <section className="rounded-3xl border border-slate-200/80 bg-white p-6">
            <h2 className="font-display text-lg font-bold text-slate-900">
              Ringkasan Pribadi
            </h2>
            <p className="mt-2.5 text-sm leading-relaxed text-slate-600">
              {candidate.summary}
            </p>
          </section>

          {/* Jawaban Pertanyaan Screening saat Melamar */}
          <section className="rounded-3xl border border-slate-200/80 bg-white p-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-display text-lg font-bold text-slate-900">
                Jawaban Pertanyaan Perusahaan
              </h2>
              <span className="rounded-md bg-blue-50 px-2.5 py-0.5 text-[11px] font-semibold text-blue-700">
                Diisi saat melamar
              </span>
            </div>

            {!candidate.answers || candidate.answers.length === 0 ? (
              <p className="mt-2.5 text-sm text-slate-400">
                Pelamar tidak mengisi pertanyaan tambahan saat melamar.
              </p>
            ) : (
              <div className="mt-4 space-y-3">
                {candidate.answers.map((qa, idx) => (
                  <div
                    key={idx}
                    className="rounded-2xl border border-slate-100 bg-slate-50/50 p-4"
                  >
                    <p className="text-xs font-semibold text-slate-500">
                      #{idx + 1} · {qa.question}
                    </p>
                    <p
                      className={`mt-1.5 text-sm ${
                        qa.answer.trim()
                          ? "font-medium text-slate-900"
                          : "italic text-slate-400"
                      }`}
                    >
                      {qa.answer.trim() ? qa.answer : "Tidak dijawab"}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </section>

          <section className="rounded-3xl border border-slate-200/80 bg-white p-6">
            <h2 className="font-display text-lg font-bold text-slate-900">
              Riwayat Karier
            </h2>
            {candidate.careers.length === 0 ? (
              <p className="mt-2 text-sm text-slate-400">
                Belum ada riwayat karier (Fresh Graduate).
              </p>
            ) : (
              <div className="mt-4 space-y-4">
                {candidate.careers.map((career, idx) => (
                  <div
                    key={idx}
                    className="rounded-2xl border border-slate-100 bg-slate-50/50 p-4"
                  >
                    <h3 className="font-display text-base font-bold text-slate-900">
                      {career.role}
                    </h3>
                    <p className="text-sm font-medium text-blue-600">
                      {career.company}
                    </p>
                    <p className="mt-0.5 text-xs text-slate-400">
                      {career.period}
                    </p>
                    <p className="mt-2 text-sm text-slate-600">
                      {career.description}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </section>

          <section className="rounded-3xl border border-slate-200/80 bg-white p-6">
            <h2 className="font-display text-lg font-bold text-slate-900">
              Pendidikan
            </h2>
            <div className="mt-4 space-y-3">
              {candidate.educations.map((edu, idx) => (
                <div
                  key={idx}
                  className="rounded-2xl border border-slate-100 bg-slate-50/50 p-4"
                >
                  <h3 className="font-display text-base font-bold text-slate-900">
                    {edu.degree} — {edu.major}
                  </h3>
                  <p className="text-sm text-slate-600">{edu.institution}</p>
                  <p className="mt-0.5 text-xs text-slate-400">{edu.year}</p>
                </div>
              ))}
            </div>
          </section>

          <section className="rounded-3xl border border-slate-200/80 bg-white p-6">
            <h2 className="font-display text-lg font-bold text-slate-900">
              Lisensi &amp; Sertifikasi
            </h2>
            {candidate.licenses.length === 0 ? (
              <p className="mt-2 text-sm text-slate-400">
                Belum ada sertifikasi yang dilampirkan.
              </p>
            ) : (
              <div className="mt-4 space-y-3">
                {candidate.licenses.map((lic, idx) => (
                  <div
                    key={idx}
                    className="flex items-start gap-4 rounded-2xl border border-slate-100 bg-slate-50/50 p-4"
                  >
                    <button
                      type="button"
                      onClick={() => setPreviewCert(lic)}
                      aria-label={`Lihat sertifikat ${lic.title}`}
                      className="relative h-16 w-24 shrink-0 cursor-pointer overflow-hidden rounded-xl border border-slate-200 bg-white hover:border-blue-400 sm:h-20 sm:w-28"
                    >
                      <Image
                        src={lic.image}
                        alt={lic.title}
                        fill
                        className="object-cover"
                      />
                    </button>
                    <div>
                      <h3 className="font-display text-base font-bold text-slate-900">
                        {lic.title}
                      </h3>
                      <p className="text-sm text-slate-600">{lic.issuer}</p>
                      <p className="mt-0.5 text-xs text-slate-400">
                        Diterbitkan {lic.year}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            <section className="rounded-3xl border border-slate-200/80 bg-white p-6">
              <h2 className="font-display text-lg font-bold text-slate-900">
                Keahlian
              </h2>
              <div className="mt-4 flex flex-wrap gap-2">
                {candidate.skills.map((skill) => (
                  <span
                    key={skill}
                    className="rounded-full border border-blue-100 bg-blue-50/70 px-3.5 py-1.5 text-xs font-medium text-slate-700"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            </section>

            <section className="rounded-3xl border border-slate-200/80 bg-white p-6">
              <h2 className="font-display text-lg font-bold text-slate-900">
                Bahasa
              </h2>
              <div className="mt-4 space-y-2.5">
                {candidate.languages.map((lang) => (
                  <div
                    key={lang.name}
                    className="flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50/50 px-4 py-2.5 text-sm"
                  >
                    <span className="font-semibold text-slate-900">
                      {lang.name}
                    </span>
                    <span className="text-xs text-slate-500">{lang.level}</span>
                  </div>
                ))}
              </div>
            </section>
          </div>

          <section className="rounded-3xl border border-slate-200/80 bg-white p-6">
            <h2 className="font-display text-lg font-bold text-slate-900">
              Portofolio &amp; Proyek
            </h2>
            <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
              {candidate.projects.map((proj) => (
                <div
                  key={proj.title}
                  className="rounded-2xl border border-slate-100 bg-slate-50/50 p-4"
                >
                  <h3 className="font-display text-sm font-bold text-slate-900">
                    {proj.title}
                  </h3>
                  <p className="mt-1 text-[11px] font-semibold text-blue-600">
                    {proj.stack}
                  </p>
                  <p className="mt-2 text-xs leading-relaxed text-slate-600">
                    {proj.summary}
                  </p>
                </div>
              ))}
            </div>
          </section>

          {/* CV & Dokumen Terlampir */}
          <section className="rounded-3xl border border-slate-200/80 bg-white p-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-display text-lg font-bold text-slate-900">
                CV &amp; Dokumen
              </h2>
              <span className="rounded-md bg-blue-50 px-2.5 py-0.5 text-[11px] font-semibold text-blue-700">
                ATS-Ready
              </span>
            </div>

            <div className="mt-4 flex flex-col justify-between gap-4 rounded-2xl border border-slate-200/80 bg-slate-50/50 p-4 sm:flex-row sm:items-center">
              <div className="flex items-center gap-3.5">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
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
                  <p className="font-display text-sm font-bold text-slate-900">
                    {candidate.cvFileName}
                  </p>
                  <p className="mt-0.5 text-xs text-slate-500">
                    CV Utama Kandidat · Siap ditinjau &amp; diunduh
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setShowCvModal(true)}
                  className="cursor-pointer rounded-full bg-blue-600 px-4 py-2 text-xs font-semibold text-white shadow-sm shadow-blue-600/20 hover:bg-blue-700"
                >
                  Lihat CV
                </button>
              </div>
            </div>
          </section>
        </div>
      </div>

      {/* Modal Preview Sertifikat */}
      {previewCert && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setPreviewCert(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-sm"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-3xl overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
              <div>
                <h3 className="font-display text-base font-bold text-slate-900">
                  {previewCert.title}
                </h3>
                <p className="text-xs text-slate-500">
                  {previewCert.issuer} · {previewCert.year}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setPreviewCert(null)}
                className="cursor-pointer rounded-full p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                ×
              </button>
            </div>
            <div className="bg-slate-50 p-6">
              <div className="relative mx-auto aspect-[4/3] w-full overflow-hidden rounded-2xl border border-slate-200 bg-white">
                <Image
                  src={previewCert.image}
                  alt={previewCert.title}
                  fill
                  className="object-contain"
                />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modal Preview CV ATS Kandidat */}
      {showCvModal && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setShowCvModal(false)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-sm"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="max-h-[88vh] w-full max-w-2xl overflow-y-auto rounded-3xl border border-slate-200 bg-white p-6 shadow-2xl sm:p-8"
          >
            <div className="flex items-start justify-between border-b border-slate-100 pb-4">
              <div>
                <span className="rounded-md bg-blue-50 px-2 py-0.5 text-[11px] font-semibold text-blue-700">
                  Preview CV ATS
                </span>
                <h3 className="font-display mt-1.5 text-xl font-bold text-slate-900">
                  {candidate.name}
                </h3>
                <p className="text-xs text-slate-500">
                  {candidate.role} · {candidate.location} · {candidate.email}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowCvModal(false)}
                className="cursor-pointer rounded-full p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                ×
              </button>
            </div>

            <div className="mt-5 space-y-5 text-xs leading-relaxed text-slate-700 sm:text-sm">
              <div>
                <h4 className="font-display text-xs font-bold tracking-wider uppercase text-slate-900">
                  Ringkasan Profesional
                </h4>
                <p className="mt-1">{candidate.summary}</p>
              </div>

              {candidate.careers.length > 0 && (
                <div>
                  <h4 className="font-display text-xs font-bold tracking-wider uppercase text-slate-900">
                    Pengalaman Kerja
                  </h4>
                  <div className="mt-1.5 space-y-2">
                    {candidate.careers.map((c, i) => (
                      <div key={i}>
                        <p className="font-bold text-slate-900">
                          {c.role} — {c.company} ({c.period})
                        </p>
                        <p className="text-slate-600">{c.description}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div>
                <h4 className="font-display text-xs font-bold tracking-wider uppercase text-slate-900">
                  Pendidikan
                </h4>
                {candidate.educations.map((e, i) => (
                  <p key={i} className="mt-1">
                    <strong>
                      {e.degree} {e.major}
                    </strong>{" "}
                    — {e.institution} ({e.year})
                  </p>
                ))}
              </div>

              <div>
                <h4 className="font-display text-xs font-bold tracking-wider uppercase text-slate-900">
                  Keahlian
                </h4>
                <p className="mt-1">{candidate.skills.join(" · ")}</p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
