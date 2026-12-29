"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { CompanySidebar } from "@/components/CompanySidebar";
import { AlertDialog } from "@/components/AlertDialog";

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
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [decomposing, setDecomposing] = useState(false);
  const [revising, setRevising] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [defaultLocation, setDefaultLocation] = useState("Indonesia (Hybrid)");
  const [workplaceOption, setWorkplaceOption] = useState("Hybrid");
  const [workType, setWorkType] = useState("Full-time");
  const [payType, setPayType] = useState("Per bulan");
  const [currency, setCurrency] = useState("IDR");
  const [payMin, setPayMin] = useState("");
  const [payMax, setPayMax] = useState("");
  const [showPay, setShowPay] = useState(true);
  const [advertisePrivately, setAdvertisePrivately] = useState(false);
  const [adTier, setAdTier] = useState("standar");
  const [isConfigModalOpen, setIsConfigModalOpen] = useState(false);
  const [roleToDelete, setRoleToDelete] = useState<{
    id: string;
    title: string;
  } | null>(null);
  const [isPublished, setIsPublished] = useState(false);

  const handlePublishAll = async () => {
    if (roles.length === 0 || publishing) return;
    setPublishing(true);
    setErrorMessage(null);

    try {
      for (const role of roles) {
        const res = await fetch("/api/jobs", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            title: role.title,
            location: defaultLocation.trim() || "Indonesia",
            status: "PUBLISHED",
            idealPrompt: prompt.trim(),
            workplaceOption,
            workType,
            payType,
            currency,
            payMin: payMin.trim(),
            payMax: payMax.trim(),
            showPay: showPay && Boolean(payMin.trim() || payMax.trim()),
            advertisePrivately,
            adTier,
            roles: [
              {
                title: role.title,
                summary: role.summary,
                responsibilities: role.responsibilities.filter((r) => r.trim()),
                qualifications: role.qualifications.filter((q) => q.trim()),
              },
            ],
          }),
        });

        const data = (await res.json().catch(() => ({}))) as {
          error?: string;
        };

        if (!res.ok) {
          setErrorMessage(
            data.error ??
              "Gagal menerbitkan lowongan. Pastikan kamu sudah login sebagai perusahaan."
          );
          return;
        }
      }

      setIsPublished(true);
    } catch {
      setErrorMessage("Koneksi ke server gagal saat menerbitkan lowongan.");
    } finally {
      setPublishing(false);
    }
  };

  const handleDecompose = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!prompt.trim() || decomposing) return;
    setIsPublished(false);
    setErrorMessage(null);
    setStatusMessage(null);
    setDecomposing(true);

    try {
      const res = await fetch("/api/jobs/decompose", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt: prompt.trim() }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        roles?: DecomposedRole[];
        keyIndexUsed?: number;
        error?: string;
      };

      if (!res.ok || !data.roles) {
        setErrorMessage(
          data.error ?? "Gagal memecah kebutuhan dengan AI. Coba lagi."
        );
        return;
      }

      setRoles(data.roles);
      setStatusMessage(
        `AI berhasil memecah kebutuhan menjadi ${data.roles.length} posisi terstruktur (Groq Key #${data.keyIndexUsed ?? 1}).`
      );
    } catch {
      setErrorMessage("Koneksi ke AI gagal. Periksa jaringan dan coba lagi.");
    } finally {
      setDecomposing(false);
    }
  };

  const handleRevise = async (e: React.FormEvent) => {
    e.preventDefault();
    const rev = revisionPrompt.trim();
    if (!rev || revising) return;
    setErrorMessage(null);
    setRevising(true);

    try {
      const res = await fetch("/api/jobs/decompose/revise", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ roles, revisionPrompt: rev }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        roles?: DecomposedRole[];
        keyIndexUsed?: number;
        error?: string;
      };

      if (!res.ok || !data.roles) {
        setErrorMessage(data.error ?? "Gagal merevisi hasil AI. Coba lagi.");
        return;
      }

      setRoles(data.roles);
      setStatusMessage(
        `Revisi AI diterapkan: "${rev}" (Groq Key #${data.keyIndexUsed ?? 1}).`
      );
      setRevisionPrompt("");
    } catch {
      setErrorMessage("Koneksi ke AI gagal saat merevisi. Coba lagi.");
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
                disabled={decomposing}
                className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-xs font-semibold text-white shadow-sm shadow-blue-600/20 transition-colors hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                <span>
                  {decomposing ? "AI sedang menganalisis..." : "Pecah Kebutuhan dengan AI"}
                </span>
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
              {errorMessage && (
                <p className="mt-0.5 text-xs font-medium text-red-600">
                  {errorMessage}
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
              disabled={revising}
              className="cursor-pointer rounded-xl bg-slate-900 px-5 py-2 text-xs font-semibold text-white transition-colors hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {revising ? "Merevisi..." : "Revisi dengan AI"}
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
                              setRoleToDelete({ id: role.id, title: role.title })
                            }
                            className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1 text-xs font-semibold text-rose-600 transition-colors hover:bg-rose-600 hover:text-white"
                          >
                            <svg
                              viewBox="0 0 24 24"
                              fill="none"
                              className="h-3 w-3"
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
            <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-slate-200/80 pt-5">
              <div className="flex items-center gap-2">
                <label
                  htmlFor="decomposer-location"
                  className="text-xs font-semibold text-slate-600"
                >
                  Lokasi:
                </label>
                <input
                  id="decomposer-location"
                  type="text"
                  value={defaultLocation}
                  onChange={(e) => setDefaultLocation(e.target.value)}
                  placeholder="Contoh: Surabaya / Remote"
                  className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 focus:border-blue-500 focus:outline-none"
                />
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <div className="hidden text-right text-[11px] text-slate-500 sm:block">
                  <span className="font-semibold text-slate-700">
                    {workplaceOption} · {workType}
                  </span>
                  {payMin.trim() || payMax.trim() ? (
                    <span className="ml-1.5 text-blue-600 font-semibold">
                      ({currency} {payMin.trim() || "0"} – {payMax.trim() || "-"})
                    </span>
                  ) : null}
                </div>
                <button
                  type="button"
                  onClick={() => setIsConfigModalOpen(true)}
                  className="cursor-pointer rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-xs font-semibold text-slate-700 transition-colors hover:border-blue-300 hover:text-blue-600"
                >
                  Atur Gaji &amp; Klasifikasi Lengkap
                </button>
                <button
                  type="button"
                  disabled={publishing || roles.length === 0}
                  onClick={handlePublishAll}
                  className="cursor-pointer rounded-xl bg-blue-600 px-6 py-2.5 text-xs font-semibold text-white shadow-sm shadow-blue-600/20 hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {publishing
                    ? "Menerbitkan ke Lowongan Saya..."
                    : "Setujui & Terbitkan Semua Role"}
                </button>
              </div>
            </div>
          )}
        </section>
      </div>

      {/* Modal Atur Gaji & Klasifikasi Lengkap */}
      {isConfigModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="config-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-sm"
        >
          <div className="w-full max-w-2xl overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
              <div>
                <h2
                  id="config-modal-title"
                  className="font-display text-lg font-bold text-slate-900"
                >
                  Atur Gaji &amp; Klasifikasi Lengkap
                </h2>
                <p className="mt-0.5 text-xs text-slate-500">
                  Pengaturan ini akan diterapkan ke seluruh {roles.length} role saat diterbitkan.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsConfigModalOpen(false)}
                aria-label="Tutup modal"
                className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700"
              >
                ✕
              </button>
            </div>

            <div className="max-h-[75vh] space-y-5 overflow-y-auto p-6">
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                  Lokasi Penempatan
                </label>
                <input
                  type="text"
                  value={defaultLocation}
                  onChange={(e) => setDefaultLocation(e.target.value)}
                  placeholder="Contoh: Jakarta Selatan / Indonesia (Hybrid)"
                  className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-blue-500"
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                    Sistem Kerja
                  </label>
                  <select
                    value={workplaceOption}
                    onChange={(e) => setWorkplaceOption(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-blue-500"
                  >
                    <option value="On-site">On-site</option>
                    <option value="Hybrid">Hybrid</option>
                    <option value="Remote">Remote</option>
                  </select>
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                    Tipe Pekerjaan
                  </label>
                  <select
                    value={workType}
                    onChange={(e) => setWorkType(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-blue-500"
                  >
                    <option value="Full-time">Full-time</option>
                    <option value="Part-time">Part-time</option>
                    <option value="Kontrak">Kontrak</option>
                    <option value="Magang">Magang</option>
                  </select>
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-4">
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                    Periode Gaji
                  </label>
                  <select
                    value={payType}
                    onChange={(e) => setPayType(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-blue-500"
                  >
                    <option value="Per bulan">Per bulan</option>
                    <option value="Per tahun">Per tahun</option>
                    <option value="Per jam">Per jam</option>
                  </select>
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                    Mata Uang
                  </label>
                  <select
                    value={currency}
                    onChange={(e) => setCurrency(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-blue-500"
                  >
                    <option value="IDR">IDR</option>
                    <option value="USD">USD</option>
                    <option value="SGD">SGD</option>
                  </select>
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                    Gaji Minimum
                  </label>
                  <input
                    type="text"
                    value={payMin}
                    onChange={(e) => setPayMin(e.target.value)}
                    placeholder="Contoh: 8000000"
                    className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-blue-500"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                    Gaji Maksimum
                  </label>
                  <input
                    type="text"
                    value={payMax}
                    onChange={(e) => setPayMax(e.target.value)}
                    placeholder="Contoh: 15000000"
                    className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-blue-500"
                  />
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-100 bg-slate-50/70 p-4">
                <div className="space-y-2">
                  <label className="flex cursor-pointer items-center gap-2.5 text-xs font-medium text-slate-700">
                    <input
                      type="checkbox"
                      checked={showPay}
                      onChange={(e) => setShowPay(e.target.checked)}
                      className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                    />
                    Tampilkan kisaran gaji di halaman lowongan
                  </label>
                  <label className="flex cursor-pointer items-center gap-2.5 text-xs font-medium text-slate-700">
                    <input
                      type="checkbox"
                      checked={advertisePrivately}
                      onChange={(e) => setAdvertisePrivately(e.target.checked)}
                      className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                    />
                    Iklankan secara privat (khusus undangan)
                  </label>
                </div>

                <div>
                  <label className="mb-1 block text-[11px] font-semibold text-slate-500">
                    Tier Iklan
                  </label>
                  <select
                    value={adTier}
                    onChange={(e) => setAdTier(e.target.value)}
                    className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 outline-none focus:border-blue-500"
                  >
                    <option value="standar">Standar</option>
                    <option value="unggulan">Unggulan</option>
                  </select>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 border-t border-slate-100 px-6 py-4">
              <button
                type="button"
                onClick={() => setIsConfigModalOpen(false)}
                className="cursor-pointer rounded-xl bg-blue-600 px-6 py-2.5 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-blue-700"
              >
                Simpan Pengaturan
              </button>
            </div>
          </div>
        </div>
      )}

      <AlertDialog
        open={roleToDelete !== null}
        variant="delete"
        title="Hapus Role?"
        description={`Role "${roleToDelete?.title ?? ""}" akan dihapus dari daftar hasil dekomposisi.`}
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
