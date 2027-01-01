"use client";

import { useState } from "react";
import type { CvTailored, ProfileData } from "@/lib/profileStore";

type CvLanguage = "id" | "en";

const SECTION_LABELS: Record<
  CvLanguage,
  {
    summary: string;
    experience: string;
    projects: string;
    education: string;
    skills: string;
    certifications: string;
    languages: string;
  }
> = {
  id: {
    summary: "RINGKASAN PROFESIONAL",
    experience: "PENGALAMAN KERJA",
    projects: "PROYEK & PORTOFOLIO",
    education: "PENDIDIKAN",
    skills: "KEAHLIAN TEKNIS & KOMPETENSI",
    certifications: "LISENSI & SERTIFIKASI",
    languages: "BAHASA",
  },
  en: {
    summary: "PROFESSIONAL SUMMARY",
    experience: "WORK EXPERIENCE",
    projects: "KEY PROJECTS",
    education: "EDUCATION",
    skills: "SKILLS & COMPETENCIES",
    certifications: "LICENSES & CERTIFICATIONS",
    languages: "LANGUAGES",
  },
};

function toBulletLines(text: string): string[] {
  return text
    .split(/\r?\n/)
    .map((line) => line.replace(/^[•\-*]\s*/, "").trim())
    .filter(Boolean);
}

export function AtsCvPreview({
  profile,
  targetRole,
  targetCompany,
  tailored,
}: {
  profile: ProfileData;
  targetRole?: string;
  targetCompany?: string;
  /** Isi CV hasil penyesuaian AI CV Agent (opsional). */
  tailored?: CvTailored | null;
}) {
  const [lang, setLang] = useState<CvLanguage>("id");
  const [showPhoto, setShowPhoto] = useState(true);
  const [imgFailed, setImgFailed] = useState(false);

  const labels = SECTION_LABELS[lang];

  const fullName = profile.personal.fullName?.trim() || "Radhiyya Alea Akbar";
  const headline =
    targetRole?.trim() ||
    profile.personal.headline?.trim() ||
    "Fullstack Developer";
  const email = profile.personal.email?.trim() || "raaakb87@gmail.com";
  const phone = profile.personal.phone?.trim() || "+62 857-3880-4915";
  const location =
    profile.personal.location?.trim() || "Sidoarjo, Jawa Timur";
  const slug = profile.personal.profileSlug?.trim();
  // Hanya pakai foto profil milik pelamar yang sedang login (tanpa fallback).
  const avatarUrl = imgFailed ? null : profile.personal.avatarUrl?.trim() || null;

  const summaryText =
    tailored?.summary?.trim() ||
    profile.summary?.trim() ||
    (lang === "id"
      ? `${headline} dengan fokus pada pengembangan aplikasi web modern berbasis Next.js, TypeScript, dan arsitektur backend PostgreSQL. Terbiasa merancang antarmuka responsif, API yang aman, serta kolaborasi lintas tim untuk menghadirkan produk digital yang terukur.${targetCompany?.trim() ? ` Siap berkontribusi sebagai ${headline} di ${targetCompany.trim()}.` : ""}`
      : `${headline} focused on building modern web applications with Next.js, TypeScript, and PostgreSQL backend architecture. Experienced in crafting responsive UIs, secure APIs, and collaborating across product teams.${targetCompany?.trim() ? ` Ready to contribute as ${headline} at ${targetCompany.trim()}.` : ""}`);

  const careers =
    profile.careers.length > 0
      ? profile.careers
      : [
          {
            id: "sample-career-1",
            role: headline,
            company: "PT Inovasi Digital Nusantara",
            period: "Jan 2025 – Sekarang",
            description:
              "Mengembangkan antarmuka web modern menggunakan Next.js, TypeScript, dan Tailwind CSS.\nMengintegrasikan REST API & PostgreSQL dengan Prisma ORM untuk performa query optimal.\nMelakukan optimasi Core Web Vitals dan code review rutin bersama tim engineering.",
          },
        ];

  const educations =
    profile.educations.length > 0
      ? profile.educations
      : [
          {
            id: "sample-edu-1",
            degree: "S1",
            major: "Teknik Informatika",
            institution: "Universitas Negeri Surabaya",
            year: "2021 – 2025",
          },
        ];

  const skills: string[] = tailored
    ? tailored.skills
    : profile.skills.length > 0
      ? profile.skills.map((s) => s.name).filter(Boolean)
      : [
          "TypeScript",
          "Next.js",
          "React",
          "Node.js",
          "PostgreSQL",
          "Prisma ORM",
          "Tailwind CSS",
          "REST API",
          "Git",
        ];

  const projects = (tailored?.projects ?? profile.projects).slice(0, 3);
  const certifications = tailored?.certifications ?? profile.certifications;
  const languages =
    profile.languages.length > 0
      ? profile.languages
      : [
          { id: "sample-lang-1", name: "Bahasa Indonesia", level: "Fasih" },
          { id: "sample-lang-2", name: "Bahasa Inggris", level: "Menengah" },
        ];

  return (
    <div className="space-y-4">
      {/* Toolbar Kontrol Pratinjau (Tidak ikut tercetak saat Print PDF) */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200/90 bg-white px-4 py-3 shadow-xs print:hidden">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-3 py-1 text-[11px] font-bold text-blue-700">
            <span className="h-1.5 w-1.5 rounded-full bg-blue-600" />
            Template Standar ATS (A4)
          </span>

          <div className="flex items-center rounded-xl border border-slate-200 bg-slate-50 p-0.5 text-xs">
            <button
              type="button"
              onClick={() => setLang("id")}
              className={`cursor-pointer rounded-lg px-2.5 py-1 font-semibold transition-colors ${
                lang === "id"
                  ? "bg-white text-slate-900 shadow-xs"
                  : "text-slate-500 hover:text-slate-800"
              }`}
            >
              Indonesia
            </button>
            <button
              type="button"
              onClick={() => setLang("en")}
              className={`cursor-pointer rounded-lg px-2.5 py-1 font-semibold transition-colors ${
                lang === "en"
                  ? "bg-white text-slate-900 shadow-xs"
                  : "text-slate-500 hover:text-slate-800"
              }`}
            >
              English
            </button>
          </div>

          <button
            type="button"
            onClick={() => setShowPhoto((prev) => !prev)}
            className={`cursor-pointer rounded-xl border px-3 py-1.5 text-xs font-semibold transition-colors ${
              showPhoto
                ? "border-blue-200 bg-blue-50/70 text-blue-700"
                : "border-slate-200 bg-white text-slate-600 hover:border-slate-300"
            }`}
          >
            {showPhoto ? "Foto Profil: Tampil" : "Foto Profil: Disembunyikan"}
          </button>
        </div>

        {profile.cv.url ? (
          <a
            href={profile.cv.url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-emerald-700"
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
            <span>Unduh PDF Tersimpan</span>
          </a>
        ) : (
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-slate-800"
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
              <polyline points="6 9 6 2 18 2 18 9" />
              <path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2" />
              <rect x="6" y="14" width="12" height="8" />
            </svg>
            <span>Cetak / Simpan PDF</span>
          </button>
        )}
      </div>

      {/* Lembar Kertas A4 Standar ATS */}
      <article
        aria-label="Pratinjau CV Standar ATS"
        className="ats-cv-sheet mx-auto w-full max-w-[794px] rounded-xl border border-slate-200/90 bg-white px-7 py-8 text-slate-900 shadow-[0_14px_45px_rgba(15,23,42,0.07)] sm:px-12 sm:py-11 print:max-w-none print:rounded-none print:border-0 print:p-0 print:shadow-none"
      >
        {/* Header CV: Identitas & Kontak + Foto Profil S3 */}
        <header className="flex items-start justify-between gap-6 border-b-2 border-slate-900 pb-5">
          <div className="min-w-0 flex-1">
            <h1 className="font-sans text-2xl font-bold tracking-tight text-slate-950 uppercase sm:text-[26px]">
              {fullName}
            </h1>
            <p className="mt-1 text-sm font-semibold text-slate-700">
              {headline}
            </p>
            <p className="mt-2.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-600">
              <span>{location}</span>
              <span aria-hidden="true">•</span>
              <span>{phone}</span>
              <span aria-hidden="true">•</span>
              <span>{email}</span>
              {slug && (
                <>
                  <span aria-hidden="true">•</span>
                  <span>keriva.id/{slug}</span>
                </>
              )}
            </p>
          </div>

          {showPhoto && avatarUrl && (
            <div className="h-24 w-20 shrink-0 overflow-hidden rounded-lg border border-slate-300 bg-slate-100">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={avatarUrl}
                alt={`Foto ${fullName}`}
                className="h-full w-full object-cover"
                onError={() => setImgFailed(true)}
              />
            </div>
          )}
        </header>

        {/* Ringkasan Profesional */}
        <section className="mt-5">
          <h2 className="border-b border-slate-300 pb-1 text-xs font-bold tracking-[0.08em] text-slate-900 uppercase">
            {labels.summary}
          </h2>
          <p className="mt-2 text-[13px] leading-relaxed text-slate-700">
            {summaryText}
          </p>
        </section>

        {/* Pengalaman Kerja */}
        <section className="mt-5">
          <h2 className="border-b border-slate-300 pb-1 text-xs font-bold tracking-[0.08em] text-slate-900 uppercase">
            {labels.experience}
          </h2>
          <div className="mt-2.5 space-y-3.5">
            {careers.map((item) => {
              const bullets = item.description
                ? toBulletLines(item.description)
                : [];
              return (
                <div key={item.id}>
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <h3 className="text-[13px] font-bold text-slate-900">
                      {item.role}{" "}
                      <span className="font-normal text-slate-600">
                        — {item.company}
                      </span>
                    </h3>
                    {item.period && (
                      <span className="text-xs font-medium text-slate-500">
                        {item.period}
                      </span>
                    )}
                  </div>
                  {bullets.length > 0 && (
                    <ul className="mt-1.5 list-disc space-y-1 pl-5 text-[12.5px] leading-relaxed text-slate-700">
                      {bullets.map((line, idx) => (
                        <li key={idx}>{line}</li>
                      ))}
                    </ul>
                  )}
                </div>
              );
            })}
          </div>
        </section>

        {/* Proyek & Portofolio (jika ada) */}
        {projects.length > 0 && (
          <section className="mt-5">
            <h2 className="border-b border-slate-300 pb-1 text-xs font-bold tracking-[0.08em] text-slate-900 uppercase">
              {labels.projects}
            </h2>
            <div className="mt-2.5 space-y-2.5">
              {projects.map((proj) => (
                <div key={proj.id}>
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <h3 className="text-[13px] font-bold text-slate-900">
                      {proj.title}
                    </h3>
                    {proj.stack && (
                      <span className="text-[11.5px] font-medium text-slate-500">
                        {proj.stack}
                      </span>
                    )}
                  </div>
                  {proj.summary && (
                    <p className="mt-0.5 text-[12.5px] leading-relaxed text-slate-700">
                      {proj.summary}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Pendidikan */}
        <section className="mt-5">
          <h2 className="border-b border-slate-300 pb-1 text-xs font-bold tracking-[0.08em] text-slate-900 uppercase">
            {labels.education}
          </h2>
          <div className="mt-2.5 space-y-2">
            {educations.map((edu) => (
              <div
                key={edu.id}
                className="flex flex-wrap items-baseline justify-between gap-2"
              >
                <div>
                  <h3 className="text-[13px] font-bold text-slate-900">
                    {edu.institution}
                  </h3>
                  {(edu.degree || edu.major) && (
                    <p className="text-[12.5px] text-slate-700">
                      {[edu.degree, edu.major].filter(Boolean).join(" — ")}
                    </p>
                  )}
                </div>
                {edu.year && (
                  <span className="text-xs font-medium text-slate-500">
                    {edu.year}
                  </span>
                )}
              </div>
            ))}
          </div>
        </section>

        {/* Keahlian */}
        <section className="mt-5">
          <h2 className="border-b border-slate-300 pb-1 text-xs font-bold tracking-[0.08em] text-slate-900 uppercase">
            {labels.skills}
          </h2>
          <p className="mt-2 text-[12.5px] leading-relaxed text-slate-700">
            {skills.join(" • ")}
          </p>
        </section>

        {/* Lisensi & Sertifikasi */}
        {certifications.length > 0 && (
          <section className="mt-5">
            <h2 className="border-b border-slate-300 pb-1 text-xs font-bold tracking-[0.08em] text-slate-900 uppercase">
              {labels.certifications}
            </h2>
            <ul className="mt-2 list-disc space-y-1 pl-5 text-[12.5px] text-slate-700">
              {certifications.map((cert) => (
                <li key={cert.id}>
                  <span className="font-semibold text-slate-900">
                    {cert.title}
                  </span>
                  {cert.issuer ? ` — ${cert.issuer}` : ""}
                  {cert.year ? ` (${cert.year})` : ""}
                </li>
              ))}
            </ul>
          </section>
        )}

        {/* Bahasa */}
        {languages.length > 0 && (
          <section className="mt-5">
            <h2 className="border-b border-slate-300 pb-1 text-xs font-bold tracking-[0.08em] text-slate-900 uppercase">
              {labels.languages}
            </h2>
            <p className="mt-2 text-[12.5px] text-slate-700">
              {languages
                .map((l) => (l.level ? `${l.name} (${l.level})` : l.name))
                .join(" • ")}
            </p>
          </section>
        )}
      </article>
    </div>
  );
}
