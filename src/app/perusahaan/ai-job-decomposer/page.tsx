"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { CompanySidebar } from "@/components/CompanySidebar";

/**
 * Halaman AI Job Decomposer (`/perusahaan/ai-job-decomposer`)
 * -----------------------------------------------------------
 * Backend integration points:
 * 1. `POST /api/jobs/decompose` with `{ prompt }` -> returns `DecomposedRole[]`.
 * 2. `POST /api/jobs/decompose/revise` with `{ roles, revisionPrompt }` -> updates roles.
 * 3. `POST /api/jobs/bulk-publish` with `{ roles }` -> saves approved roles to `/perusahaan/lowongan-saya`.
 */

type DecomposedRole = {
  id: string;
  title: string;
  summary: string;
  responsibilities: string[];
  qualifications: string[];
};

const EXAMPLE_PROMPTS = [
  "Saya membutuhkan seseorang yang bisa mengembangkan website dari awal, mulai dari frontend, backend, database, hingga deployment agar website dapat diakses secara online.",
  "Saya butuh tim untuk membangun aplikasi mobile e-commerce Android & iOS beserta API pembayaran dan dashboard admin.",
  "Kami ingin membangun pipeline data analitik dan model AI rekomendasi produk untuk platform retail.",
];

const INITIAL_ROLES: DecomposedRole[] = [
  {
    id: "r1",
    title: "Frontend Developer",
    summary:
      "Membangun antarmuka website yang responsif, cepat, dan ramah pengguna.",
    responsibilities: [
      "Mengembangkan UI web menggunakan React / Next.js dan Tailwind CSS.",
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
      "Mengoptimalkan performa server dan integrasi layanan eksternal.",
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
      "Menyiapkan pipeline CI/CD, containerization, dan deployment agar website dapat diakses online.",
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

export default function AiJobDecomposerPage() {
  const [prompt, setPrompt] = useState(EXAMPLE_PROMPTS[0]);
  const [roles, setRoles] = useState<DecomposedRole[]>(INITIAL_ROLES);
  const [editingRoleId, setEditingRoleId] = useState<string | null>(null);
  const [revisionPrompt, setRevisionPrompt] = useState("");
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [isPublished, setIsPublished] = useState(false);

  const handleDecompose = (e: React.FormEvent) => {
    e.preventDefault();
    if (!prompt.trim()) return;
    setIsPublished(false);
    setStatusMessage(
      `AI berhasil memecah kebutuhan menjadi ${roles.length} posisi terstruktur.`
    );
  };

  const handleRevise = (e: React.FormEvent) => {
    e.preventDefault();
    const rev = revisionPrompt.trim();
    if (!rev) return;

    if (rev.toLowerCase().includes("qa")) {
      setRoles((prev) =>
        prev.some((r) => r.title.toLowerCase().includes("qa"))
          ? prev
          : [
              ...prev,
              {
                id: `r-${Date.now()}`,
                title: "QA Engineer",
                summary:
                  "Memastikan kualitas aplikasi melalui pengujian manual dan otomatis sebelum rilis.",
                responsibilities: [
                  "Menyusun test plan, test case, dan regression testing.",
                  "Melaporkan bug dan memverifikasi perbaikan bersama developer.",
                ],
                qualifications: [
                  "Memahami pengujian API, UI automation, dan pelacakan bug.",
                  "Teliti dan terbiasa bekerja dengan alur CI/CD.",
                ],
              },
            ]
      );
    }

    setStatusMessage(`Revisi AI diterapkan: "${rev}"`);
    setRevisionPrompt("");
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

  return (
    <div className="flex min-h-screen bg-slate-50/70 text-slate-900">
      <CompanySidebar />

      <div className="flex-1 px-4 py-6 sm:px-8 lg:px-10 lg:py-8">
        {/* Header */}
        <header className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Link
              href="/perusahaan"
              className="inline-flex items-center lg:hidden"
            >
              <Image
                src="/KerivaLogoNewblack.png"
                alt="Keriva"
                width={110}
                height={32}
                className="h-6 w-auto object-contain"
              />
            </Link>
            <div>
              <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                AI Job Decomposer
              </h1>
              <p className="mt-0.5 text-xs text-slate-500 sm:text-sm">
                Tuliskan kebutuhan proyekmu, dan AI otomatis mengidentifikasi
                posisi, deskripsi, tanggung jawab, serta kualifikasinya.
              </p>
            </div>
          </div>

          <Link
            href="/perusahaan/lowongan-saya"
            className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 transition-colors hover:border-blue-300 hover:text-blue-600"
          >
            Lihat Lowongan Saya
          </Link>
        </header>

        {/* Prompt Input Card */}
        <section className="mt-6 rounded-3xl border border-blue-100 bg-white p-6 shadow-[0_8px_28px_rgba(37,99,235,0.05)]">
          <form onSubmit={handleDecompose}>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label
                htmlFor="decomposer-prompt"
                className="font-display text-sm font-bold text-slate-900"
              >
                Jelaskan kebutuhan proyek atau tim Anda
              </label>
              <span className="rounded-full bg-blue-50 px-3 py-1 text-[11px] font-semibold text-blue-600">
                ✦ AI Otomatis
              </span>
            </div>

            <textarea
              id="decomposer-prompt"
              rows={3}
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="Contoh: Saya membutuhkan seseorang yang bisa mengembangkan website dari awal, mulai dari frontend, backend, database, hingga deployment..."
              className="mt-3 w-full rounded-2xl border border-slate-200 bg-slate-50/50 p-4 text-sm leading-relaxed text-slate-800 placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:outline-none"
            />

            <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-[11px] font-medium text-slate-400">
                  Contoh cepat:
                </span>
                {EXAMPLE_PROMPTS.map((ex, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setPrompt(ex)}
                    className="cursor-pointer rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-[11px] font-medium text-slate-600 transition-colors hover:border-blue-300 hover:text-blue-600"
                  >
                    Template {idx + 1}
                  </button>
                ))}
              </div>

              <button
                type="submit"
                className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-xs font-semibold text-white shadow-sm shadow-blue-600/20 transition-colors hover:bg-blue-700"
              >
                <span>Pecah Kebutuhan dengan AI</span>
              </button>
            </div>
          </form>
        </section>

        {/* Hasil Decomposer + Revisi AI */}
        <section className="mt-7">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-lg font-bold text-slate-900">
                Hasil Identifikasi Posisi ({roles.length} Role)
              </h2>
              {statusMessage && (
                <p className="mt-0.5 text-xs font-medium text-blue-600">
                  {statusMessage}
                </p>
              )}
            </div>

            <button
              type="button"
              onClick={handleAddManualRole}
              className="cursor-pointer rounded-full border border-blue-200 bg-white px-4 py-2 text-xs font-semibold text-blue-600 transition-colors hover:bg-blue-50"
            >
              + Tambah Role Manual
            </button>
          </div>

          {/* Instruksi Revisi AI */}
          <form
            onSubmit={handleRevise}
            className="mt-4 flex flex-col gap-2 rounded-2xl border border-blue-100 bg-blue-50/60 p-3.5 sm:flex-row"
          >
            <input
              type="text"
              value={revisionPrompt}
              onChange={(e) => setRevisionPrompt(e.target.value)}
              placeholder="Minta AI revisi hasil di bawah (contoh: Tambahkan QA Engineer, atau ubah kualifikasi Backend)..."
              className="flex-1 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none sm:text-sm"
            />
            <button
              type="submit"
              className="cursor-pointer rounded-xl bg-slate-900 px-5 py-2 text-xs font-semibold text-white transition-colors hover:bg-blue-700"
            >
              Revisi dengan AI
            </button>
          </form>

          {/* Grid Role Cards */}
          <div className="mt-5 grid grid-cols-1 gap-5 md:grid-cols-2">
            {roles.map((role) => {
              const isEditing = editingRoleId === role.id;

              return (
                <article
                  key={role.id}
                  className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-[0_6px_20px_rgba(15,23,42,0.02)] transition-colors hover:border-blue-200"
                >
                  {isEditing ? (
                    <div className="space-y-3">
                      <input
                        type="text"
                        value={role.title}
                        onChange={(e) =>
                          setRoles((prev) =>
                            prev.map((r) =>
                              r.id === role.id
                                ? { ...r, title: e.target.value }
                                : r
                            )
                          )
                        }
                        className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm font-bold text-slate-900 focus:border-blue-500 focus:outline-none"
                      />
                      <textarea
                        rows={2}
                        value={role.summary}
                        onChange={(e) =>
                          setRoles((prev) =>
                            prev.map((r) =>
                              r.id === role.id
                                ? { ...r, summary: e.target.value }
                                : r
                            )
                          )
                        }
                        className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-700 focus:border-blue-500 focus:outline-none"
                      />
                      <textarea
                        rows={3}
                        value={role.responsibilities.join("\n")}
                        onChange={(e) =>
                          setRoles((prev) =>
                            prev.map((r) =>
                              r.id === role.id
                                ? {
                                    ...r,
                                    responsibilities: e.target.value.split("\n"),
                                  }
                                : r
                            )
                          )
                        }
                        className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-700 focus:border-blue-500 focus:outline-none"
                      />
                      <textarea
                        rows={3}
                        value={role.qualifications.join("\n")}
                        onChange={(e) =>
                          setRoles((prev) =>
                            prev.map((r) =>
                              r.id === role.id
                                ? {
                                    ...r,
                                    qualifications: e.target.value.split("\n"),
                                  }
                                : r
                            )
                          )
                        }
                        className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-700 focus:border-blue-500 focus:outline-none"
                      />
                      <div className="flex justify-end">
                        <button
                          type="button"
                          onClick={() => setEditingRoleId(null)}
                          className="cursor-pointer rounded-full bg-blue-600 px-4 py-1.5 text-xs font-semibold text-white hover:bg-blue-700"
                        >
                          Simpan
                        </button>
                      </div>
                    </div>
                  ) : (
                    <>
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="font-display text-lg font-bold text-slate-900">
                          {role.title}
                        </h3>
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => setEditingRoleId(role.id)}
                            className="cursor-pointer rounded-lg px-2.5 py-1 text-xs font-semibold text-blue-600 hover:bg-blue-50"
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              setRoles((prev) =>
                                prev.filter((r) => r.id !== role.id)
                              )
                            }
                            className="cursor-pointer rounded-lg px-2.5 py-1 text-xs font-semibold text-slate-400 hover:bg-red-50 hover:text-red-600"
                          >
                            Hapus
                          </button>
                        </div>
                      </div>

                      <p className="mt-1.5 text-xs leading-relaxed text-slate-500">
                        {role.summary}
                      </p>

                      <p className="mt-4 text-xs font-bold text-slate-800">
                        Tanggung Jawab
                      </p>
                      <ul className="mt-1.5 space-y-1 text-xs text-slate-600">
                        {role.responsibilities
                          .filter((item) => item.trim())
                          .map((item, i) => (
                            <li
                              key={`${role.id}-r-${i}`}
                              className="flex items-start gap-2"
                            >
                              <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-blue-600" />
                              <span>{item}</span>
                            </li>
                          ))}
                      </ul>

                      <p className="mt-4 text-xs font-bold text-slate-800">
                        Kualifikasi
                      </p>
                      <ul className="mt-1.5 space-y-1 text-xs text-slate-600">
                        {role.qualifications
                          .filter((item) => item.trim())
                          .map((item, i) => (
                            <li
                              key={`${role.id}-q-${i}`}
                              className="flex items-start gap-2"
                            >
                              <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-slate-400" />
                              <span>{item}</span>
                            </li>
                          ))}
                      </ul>
                    </>
                  )}
                </article>
              );
            })}
          </div>

          {/* Publish Footer */}
          {isPublished ? (
            <div className="mt-6 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-emerald-200 bg-emerald-50/70 px-6 py-4">
              <p className="text-sm font-semibold text-emerald-900">
                {roles.length} posisi berhasil disetujui dan diterbitkan!
              </p>
              <Link
                href="/perusahaan/lowongan-saya"
                className="rounded-full bg-blue-600 px-5 py-2 text-xs font-semibold text-white hover:bg-blue-700"
              >
                Kelola di Lowongan Saya →
              </Link>
            </div>
          ) : (
            <div className="mt-6 flex flex-wrap items-center justify-end gap-3 border-t border-slate-200/80 pt-5">
              <Link
                href="/perusahaan/buat-lowongan"
                className="rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                Atur Gaji &amp; Klasifikasi Lengkap
              </Link>
              <button
                type="button"
                onClick={() => setIsPublished(true)}
                className="cursor-pointer rounded-xl bg-blue-600 px-6 py-2.5 text-xs font-semibold text-white shadow-sm shadow-blue-600/20 hover:bg-blue-700"
              >
                Setujui &amp; Terbitkan Semua Role
              </button>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
