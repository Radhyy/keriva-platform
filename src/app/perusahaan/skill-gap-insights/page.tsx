"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";
import { CompanySidebar } from "@/components/CompanySidebar";

type SkillGapItem = {
  id: string;
  skill: string;
  role: string;
  supplyPct: number;
  demandPct: number;
  applicantsHave: number;
  totalApplicants: number;
  status: "Terpenuhi" | "Perlu Perhatian" | "Defisit Kritis";
};

const SKILL_GAP_DATA: SkillGapItem[] = [
  {
    id: "sg-1",
    skill: "Next.js & TypeScript",
    role: "Frontend Developer",
    supplyPct: 86,
    demandPct: 95,
    applicantsHave: 36,
    totalApplicants: 42,
    status: "Terpenuhi",
  },
  {
    id: "sg-2",
    skill: "Tailwind CSS & Responsive UI",
    role: "Frontend Developer",
    supplyPct: 90,
    demandPct: 90,
    applicantsHave: 38,
    totalApplicants: 42,
    status: "Terpenuhi",
  },
  {
    id: "sg-3",
    skill: "PostgreSQL Query Optimization",
    role: "Backend Developer",
    supplyPct: 58,
    demandPct: 90,
    applicantsHave: 22,
    totalApplicants: 38,
    status: "Perlu Perhatian",
  },
  {
    id: "sg-4",
    skill: "Go / Microservices Architecture",
    role: "Backend Developer",
    supplyPct: 42,
    demandPct: 85,
    applicantsHave: 16,
    totalApplicants: 38,
    status: "Defisit Kritis",
  },
  {
    id: "sg-5",
    skill: "Kubernetes & Terraform",
    role: "DevOps Engineer",
    supplyPct: 34,
    demandPct: 92,
    applicantsHave: 9,
    totalApplicants: 26,
    status: "Defisit Kritis",
  },
  {
    id: "sg-6",
    skill: "Docker & CI/CD Pipeline",
    role: "DevOps Engineer",
    supplyPct: 69,
    demandPct: 90,
    applicantsHave: 18,
    totalApplicants: 26,
    status: "Perlu Perhatian",
  },
  {
    id: "sg-7",
    skill: "Redis Caching & Indexing",
    role: "Database Engineer",
    supplyPct: 64,
    demandPct: 88,
    applicantsHave: 14,
    totalApplicants: 22,
    status: "Perlu Perhatian",
  },
];

const ROLE_SUMMARIES = [
  {
    role: "Frontend Developer",
    readiness: 88,
    strongSkills: ["React / Next.js", "Tailwind CSS", "TypeScript"],
    missingSkills: ["Unit Testing (Jest/Vitest)", "Web Accessibility"],
  },
  {
    role: "Backend Developer",
    readiness: 67,
    strongSkills: ["Node.js / Express", "REST API Design"],
    missingSkills: ["Go (Golang)", "Query Tuning PostgreSQL", "Redis"],
  },
  {
    role: "DevOps Engineer",
    readiness: 54,
    strongSkills: ["Linux Server", "Docker Dasar", "GitHub Actions"],
    missingSkills: ["Kubernetes Production", "Terraform IaC"],
  },
  {
    role: "Database Engineer",
    readiness: 72,
    strongSkills: ["SQL Relasional", "Backup & Restore"],
    missingSkills: ["High Availability Replication", "Partitioning"],
  },
];

const ROLE_FILTERS = [
  "Semua Posisi",
  "Frontend Developer",
  "Backend Developer",
  "DevOps Engineer",
  "Database Engineer",
];

const STATUS_STYLE: Record<SkillGapItem["status"], string> = {
  Terpenuhi: "border-emerald-200 bg-emerald-50 text-emerald-700",
  "Perlu Perhatian": "border-amber-200 bg-amber-50 text-amber-700",
  "Defisit Kritis": "border-rose-200 bg-rose-50 text-rose-700",
};

export default function SkillGapInsightsPage() {
  const [roleFilter, setRoleFilter] = useState("Semua Posisi");
  const [search, setSearch] = useState("");

  const filteredSkills = useMemo(() => {
    const q = search.trim().toLowerCase();
    return SKILL_GAP_DATA.filter((item) => {
      const matchRole =
        roleFilter === "Semua Posisi" || item.role === roleFilter;
      const matchQuery =
        !q ||
        item.skill.toLowerCase().includes(q) ||
        item.role.toLowerCase().includes(q);
      return matchRole && matchQuery;
    });
  }, [roleFilter, search]);

  const filteredRoles = useMemo(() => {
    return roleFilter === "Semua Posisi"
      ? ROLE_SUMMARIES
      : ROLE_SUMMARIES.filter((r) => r.role === roleFilter);
  }, [roleFilter]);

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
                Skill Gap Insights
              </h1>
              <p className="mt-0.5 text-xs text-slate-500 sm:text-sm">
                Analisis kesenjangan kompetensi pelamar terhadap kebutuhan
                kualifikasi lowongan aktif Anda.
              </p>
            </div>
          </div>

          <Link
            href="/perusahaan/ai-talent-matching"
            className="inline-flex items-center gap-2 rounded-full bg-blue-600 px-5 py-2.5 text-xs font-semibold text-white shadow-sm shadow-blue-600/20 transition-colors hover:bg-blue-700"
          >
            <span>Lihat AI Talent Matching →</span>
          </Link>
        </header>

        {/* Summary Strip (4 Kartu ala Lowongan Saya) */}
        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {[
            {
              title: "Kesiapan Skill Pelamar",
              value: "74%",
              sub: "+6% dibanding bulan lalu",
              dotColor: "bg-indigo-400",
              heights: [2, 3, 4, 3, 5, 4, 3, 5, 4],
            },
            {
              title: "Kompetensi Terpenuhi",
              value: "12",
              sub: "Sesuai standar kualifikasi",
              dotColor: "bg-emerald-400",
              heights: [3, 4, 3, 5, 4, 3, 5, 4, 5],
            },
            {
              title: "Skill Defisit Kritis",
              value: "2",
              sub: "Kubernetes & Go",
              dotColor: "bg-rose-400",
              heights: [4, 3, 2, 4, 3, 2, 3, 2, 1],
            },
            {
              title: "Posisi Dianalisis",
              value: "4",
              sub: "128 total pelamar aktif",
              dotColor: "bg-sky-400",
              heights: [2, 4, 3, 4, 2, 3, 5, 4, 3],
            },
          ].map((stat) => (
            <div
              key={stat.title}
              className="flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-white p-5 shadow-[0_6px_20px_rgba(15,23,42,0.02)]"
            >
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs font-semibold text-slate-700">
                  {stat.title}
                </p>
                <span className="flex h-7 w-7 items-center justify-center rounded-full border border-slate-200 text-slate-500">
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
                    <path d="M7 17L17 7" />
                    <path d="M8 7h9v9" />
                  </svg>
                </span>
              </div>

              <div className="mt-5 flex items-end justify-between gap-3">
                <div>
                  <span className="font-display text-2xl font-bold tracking-tight text-slate-900">
                    {stat.value}
                  </span>
                  <p className="mt-0.5 text-[11px] font-medium text-slate-500">
                    {stat.sub}
                  </p>
                </div>

                <div aria-hidden="true" className="flex items-end gap-[3px]">
                  {stat.heights.map((count, colIdx) => (
                    <div
                      key={colIdx}
                      className="flex flex-col-reverse gap-[3px]"
                    >
                      {Array.from({ length: count }).map((_, dotIdx) => (
                        <span
                          key={dotIdx}
                          className={`h-1 w-1 rounded-full ${stat.dotColor}`}
                        />
                      ))}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Filter Posisi & Search */}
        <div className="mt-6 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div className="flex flex-wrap items-center gap-2">
            {ROLE_FILTERS.map((role) => {
              const active = roleFilter === role;
              return (
                <button
                  key={role}
                  type="button"
                  onClick={() => setRoleFilter(role)}
                  className={`cursor-pointer rounded-full border px-4 py-1.5 text-xs font-semibold transition-all ${
                    active
                      ? "border-slate-900 bg-slate-900 text-white"
                      : "border-slate-200 bg-white text-slate-600 hover:border-blue-300 hover:text-blue-600"
                  }`}
                >
                  {role}
                </button>
              );
            })}
          </div>

          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari skill atau posisi..."
            className="w-full rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none sm:w-64"
          />
        </div>

        {/* Main Grid: Bar Kesenjangan Skill + Rekomendasi AI */}
        <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Kiri: Daftar Skill Gap */}
          <section className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm lg:col-span-7">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h2 className="font-display text-base font-bold text-slate-900">
                  Perbandingan Ketersediaan vs Kebutuhan Skill
                </h2>
                <p className="mt-0.5 text-xs text-slate-500">
                  Persentase pelamar yang memiliki skill dibanding kebutuhan
                  minimum lowongan.
                </p>
              </div>
            </div>

            <div className="mt-5 space-y-4">
              {filteredSkills.length === 0 ? (
                <p className="py-8 text-center text-xs text-slate-500">
                  Tidak ada data skill yang cocok dengan pencarian.
                </p>
              ) : (
                filteredSkills.map((item) => {
                  const gap = Math.max(0, item.demandPct - item.supplyPct);
                  return (
                    <div
                      key={item.id}
                      className="rounded-2xl border border-slate-100 bg-slate-50/60 p-4"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <h3 className="font-display text-sm font-bold text-slate-900">
                            {item.skill}
                          </h3>
                          <p className="text-[11px] text-slate-500">
                            {item.role} · {item.applicantsHave}/
                            {item.totalApplicants} pelamar menguasai
                          </p>
                        </div>

                        <span
                          className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${STATUS_STYLE[item.status]}`}
                        >
                          {item.status}
                          {gap > 0 ? ` (-${gap}%)` : ""}
                        </span>
                      </div>

                      <div className="mt-3 space-y-1.5">
                        <div className="flex items-center justify-between text-[11px] text-slate-500">
                          <span>Ketersediaan Pelamar</span>
                          <span className="font-semibold text-slate-800">
                            {item.supplyPct}%
                          </span>
                        </div>
                        <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200">
                          <div
                            className={`h-full rounded-full ${
                              item.status === "Terpenuhi"
                                ? "bg-emerald-500"
                                : item.status === "Perlu Perhatian"
                                  ? "bg-amber-500"
                                  : "bg-rose-500"
                            }`}
                            style={{ width: `${item.supplyPct}%` }}
                          />
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </section>

          {/* Kanan: Rekomendasi AI & Ringkasan per Posisi */}
          <div className="space-y-6 lg:col-span-5">
            <section className="rounded-3xl border border-blue-200/80 bg-gradient-to-br from-blue-600 to-blue-700 p-6 text-white shadow-lg shadow-blue-600/15">
              <div className="flex items-center gap-2">
                <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-white/15 text-xs font-bold">
                  AI
                </span>
                <h2 className="font-display text-base font-bold">
                  Rekomendasi Strategi Rekrutmen
                </h2>
              </div>

              <div className="mt-4 space-y-3 text-xs leading-relaxed text-blue-50">
                <div className="rounded-2xl bg-white/10 p-3.5">
                  <p className="font-bold text-white">
                    1. Longgarkan Syarat Kubernetes pada DevOps
                  </p>
                  <p className="mt-1">
                    Hanya 34% pelamar menguasai Kubernetes production, namun 69%
                    sudah mahir Docker &amp; CI/CD. Jadikan Kubernetes sebagai{" "}
                    <em>Nilai Tambah</em> agar kandidat potensial tetap masuk.
                  </p>
                </div>

                <div className="rounded-2xl bg-white/10 p-3.5">
                  <p className="font-bold text-white">
                    2. Undang Cepat Kandidat Frontend
                  </p>
                  <p className="mt-1">
                    Kesiapan skill Frontend mencapai 88%. Segera kirim undangan
                    wawancara melalui menu Undangan AI sebelum kandidat
                    menerima tawaran lain.
                  </p>
                </div>
              </div>
            </section>

            {/* Ringkasan per Posisi */}
            <section className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm">
              <h2 className="font-display text-base font-bold text-slate-900">
                Ringkasan Kesiapan per Posisi
              </h2>
              <div className="mt-4 space-y-3">
                {filteredRoles.map((r) => (
                  <div
                    key={r.role}
                    className="rounded-2xl border border-slate-100 bg-slate-50/70 p-4"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="font-display text-sm font-bold text-slate-900">
                        {r.role}
                      </h3>
                      <span className="rounded-full bg-blue-50 px-2.5 py-0.5 text-xs font-bold text-blue-700">
                        {r.readiness}% Siap
                      </span>
                    </div>

                    <div className="mt-2.5 flex flex-wrap gap-1.5">
                      {r.strongSkills.map((s) => (
                        <span
                          key={s}
                          className="rounded-md bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-emerald-700"
                        >
                          ✓ {s}
                        </span>
                      ))}
                      {r.missingSkills.map((s) => (
                        <span
                          key={s}
                          className="rounded-md bg-rose-50 px-2 py-0.5 text-[10px] font-semibold text-rose-700"
                        >
                          ! {s}
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </section>
          </div>
        </div>
      </div>
    </div>
  );
}
