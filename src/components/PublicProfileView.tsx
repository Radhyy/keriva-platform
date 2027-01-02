"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Footer } from "@/components/Footer";
import { Navbar } from "@/components/Navbar";
import type { PublicProfileDetail } from "@/lib/publicProfiles";

export function PublicProfileView({
  profile,
}: {
  profile: PublicProfileDetail;
}) {
  const [imgFailed, setImgFailed] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [previewCert, setPreviewCert] = useState<{
    title: string;
    issuer: string;
    year: string;
    image: string;
  } | null>(null);

  // Catat satu kali tampilan profil begitu halaman detail dibuka (profileViews +1).
  const recordedView = useRef(false);
  useEffect(() => {
    if (recordedView.current) return;
    recordedView.current = true;
    void fetch(`/api/public-profiles/${profile.id}/view`, {
      method: "POST",
    }).catch(() => {
      // Abaikan bila pencatatan gagal; tidak mengganggu tampilan profil.
    });
  }, [profile.id]);

  const handleShareProfile = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
    } catch {
      // Abaikan jika clipboard API tidak tersedia.
    }
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 1800);
  };

  const initials = profile.name
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() ?? "")
    .join("");

  return (
    <div className="min-h-screen bg-slate-50/70 text-slate-900">
      <Navbar />

      <main className="mx-auto max-w-5xl px-4 pt-28 pb-16 sm:px-6 sm:pt-32">
        {/* Top Bar Back */}
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <Link
            href="/cari-profil"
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
            <span>Kembali ke Cari Profile</span>
          </Link>
        </div>

        {/* Header Card */}
        <section className="overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-[0_10px_34px_rgba(15,23,42,0.03)]">
          <div className="relative h-36 w-full overflow-hidden bg-blue-600 sm:h-44">
            <Image
              src="/border2.jpg"
              alt="Banner profil publik"
              fill
              priority
              unoptimized
              className="object-cover"
            />
          </div>

          <div className="px-6 pb-7 sm:px-8">
            <div className="relative flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div className="relative -mt-12 flex h-24 w-24 items-center justify-center overflow-hidden rounded-2xl border-4 border-white bg-blue-50 text-2xl font-bold text-blue-600 shadow-md sm:h-28 sm:w-28">
                {profile.avatarUrl && !imgFailed ? (
                  <Image
                    src={profile.avatarUrl}
                    alt={profile.name}
                    fill
                    unoptimized
                    onError={() => setImgFailed(true)}
                    className="object-cover"
                  />
                ) : (
                  <span className="font-display">{initials}</span>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => void handleShareProfile()}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 transition-all hover:border-blue-300 hover:text-blue-600 active:scale-95"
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
                    <circle cx="18" cy="5" r="3" />
                    <circle cx="6" cy="12" r="3" />
                    <circle cx="18" cy="19" r="3" />
                    <line x1="8.59" y1="13.51" x2="15.42" y2="17.49" />
                    <line x1="15.41" y1="6.51" x2="8.59" y2="10.49" />
                  </svg>
                  <span>{copiedLink ? "Tautan Disalin!" : "Bagikan Profil"}</span>
                </button>
              </div>
            </div>

            <div className="mt-4">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                  {profile.name}
                </h1>
                {profile.verified && (
                  <span
                    title="Profil Terverifikasi"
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
                )}
                <span className="rounded-full bg-blue-50 px-3 py-0.5 text-[11px] font-semibold text-blue-700">
                  {profile.availability}
                </span>
              </div>

              <p className="mt-1 text-sm font-medium text-blue-600">
                {profile.headline}
              </p>

              <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-slate-500">
                <span>{profile.location}, Indonesia</span>
                <span>·</span>
                <span>{profile.experience}</span>
                <span>·</span>
                <span>{profile.email}</span>
              </div>
            </div>
          </div>
        </section>

        {/* Konten Profil */}
        <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-3">
          <div className="space-y-6 lg:col-span-2">
            {/* Ringkasan Pribadi */}
            <section className="rounded-3xl border border-slate-200/80 bg-white p-6">
              <h2 className="font-display text-lg font-bold text-slate-900">
                Ringkasan Pribadi
              </h2>
              <p className="mt-2.5 text-sm leading-relaxed text-slate-600">
                {profile.summary}
              </p>
            </section>

            {/* Riwayat Karier */}
            <section className="rounded-3xl border border-slate-200/80 bg-white p-6">
              <h2 className="font-display text-lg font-bold text-slate-900">
                Riwayat Karier
              </h2>
              <div className="mt-4 space-y-4">
                {profile.careers.map((career, idx) => (
                  <div
                    key={idx}
                    className="rounded-2xl border border-slate-100 bg-slate-50/70 p-4"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h3 className="font-display text-sm font-bold text-slate-900">
                        {career.role}
                      </h3>
                      <span className="text-xs font-medium text-slate-400">
                        {career.period}
                      </span>
                    </div>
                    <p className="mt-0.5 text-xs font-semibold text-blue-600">
                      {career.company}
                    </p>
                    <p className="mt-2 text-xs leading-relaxed text-slate-600">
                      {career.description}
                    </p>
                  </div>
                ))}
              </div>
            </section>

            {/* Pendidikan */}
            <section className="rounded-3xl border border-slate-200/80 bg-white p-6">
              <h2 className="font-display text-lg font-bold text-slate-900">
                Pendidikan
              </h2>
              <div className="mt-4 space-y-3">
                {profile.educations.map((edu, idx) => (
                  <div
                    key={idx}
                    className="rounded-2xl border border-slate-100 bg-slate-50/70 p-4"
                  >
                    <h3 className="font-display text-sm font-bold text-slate-900">
                      {edu.institution}
                    </h3>
                    <p className="mt-0.5 text-xs text-slate-600">
                      {edu.degree} · {edu.major}
                    </p>
                    <p className="mt-1 text-[11px] text-slate-400">
                      Lulus {edu.year}
                    </p>
                  </div>
                ))}
              </div>
            </section>

            {/* Proyek & Portofolio */}
            <section className="rounded-3xl border border-slate-200/80 bg-white p-6">
              <h2 className="font-display text-lg font-bold text-slate-900">
                Portofolio &amp; Proyek
              </h2>
              <div className="mt-4 space-y-3">
                {profile.projects.map((proj, idx) => (
                  <div
                    key={idx}
                    className="rounded-2xl border border-slate-100 bg-slate-50/70 p-4"
                  >
                    <h3 className="font-display text-sm font-bold text-slate-900">
                      {proj.title}
                    </h3>
                    <p className="mt-0.5 text-xs font-semibold text-blue-600">
                      {proj.stack}
                    </p>
                    <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                      {proj.summary}
                    </p>
                  </div>
                ))}
              </div>
            </section>
          </div>

          {/* Kolom Kanan */}
          <div className="space-y-6">
            {/* Keahlian */}
            <section className="rounded-3xl border border-slate-200/80 bg-white p-6">
              <h2 className="font-display text-base font-bold text-slate-900">
                Keahlian
              </h2>
              <div className="mt-3 flex flex-wrap gap-2">
                {profile.skills.map((skill) => (
                  <span
                    key={skill}
                    className="rounded-full border border-blue-100 bg-blue-50/70 px-3 py-1 text-xs font-semibold text-blue-700"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            </section>

            {/* Lisensi & Sertifikasi */}
            <section className="rounded-3xl border border-slate-200/80 bg-white p-6">
              <h2 className="font-display text-base font-bold text-slate-900">
                Lisensi &amp; Sertifikasi
              </h2>
              <div className="mt-3 space-y-3">
                {profile.certifications.map((cert, idx) => (
                  <div
                    key={idx}
                    className="flex items-start gap-3 rounded-2xl border border-slate-100 bg-slate-50/70 p-3.5"
                  >
                    {cert.image ? (
                      <button
                        type="button"
                        onClick={() =>
                          setPreviewCert({
                            title: cert.title,
                            issuer: cert.issuer,
                            year: cert.year,
                            image: cert.image!,
                          })
                        }
                        className="relative h-12 w-14 shrink-0 cursor-pointer overflow-hidden rounded-xl border border-slate-200 bg-white hover:border-blue-300"
                      >
                        <Image
                          src={cert.image}
                          alt={cert.title}
                          fill
                          unoptimized
                          className="object-cover"
                        />
                      </button>
                    ) : (
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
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
                          <circle cx="12" cy="8" r="6" />
                          <path d="M8.21 13.89L7 23l5-3 5 3-1.21-9.12" />
                        </svg>
                      </div>
                    )}
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-slate-900">
                        {cert.title}
                      </p>
                      <p className="mt-0.5 text-[11px] text-slate-500">
                        {cert.issuer} · {cert.year}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* Bahasa */}
            <section className="rounded-3xl border border-slate-200/80 bg-white p-6">
              <h2 className="font-display text-base font-bold text-slate-900">
                Bahasa
              </h2>
              <div className="mt-3 space-y-2">
                {profile.languages.map((lang, idx) => (
                  <div
                    key={idx}
                    className="flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50/70 px-3.5 py-2 text-xs"
                  >
                    <span className="font-semibold text-slate-800">
                      {lang.name}
                    </span>
                    <span className="text-slate-500">{lang.level}</span>
                  </div>
                ))}
              </div>
            </section>
          </div>
        </div>
      </main>

      <Footer />

      {/* Preview Sertifikat */}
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
                className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-slate-100 text-slate-500 hover:bg-slate-200"
              >
                ✕
              </button>
            </div>
            <div className="bg-slate-100 p-4 flex justify-center">
              <Image
                src={previewCert.image}
                alt={previewCert.title}
                width={900}
                height={620}
                unoptimized
                className="max-h-[75vh] w-auto rounded-xl object-contain"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
