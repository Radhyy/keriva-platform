"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";
import { CompanySidebar } from "@/components/CompanySidebar";

/**
 * Halaman Undangan AI (`/perusahaan/undangan-ai`)
 * ----------------------------------------------
 * Backend integration points:
 * 1. `GET /api/invitations` -> load candidates & AI-drafted email invitations.
 * 2. `POST /api/invitations/draft-ai` -> regenerate email draft with chosen tone.
 * 3. `POST /api/invitations/:id/approve-send` -> approve & send email to candidate.
 */

type InvitationStatus =
  | "Perlu Persetujuan"
  | "Terkirim"
  | "Diterima"
  | "Ditolak";

type InvitationItem = {
  id: string;
  candidateName: string;
  initials: string;
  role: string;
  location: string;
  matchScore: number;
  status: InvitationStatus;
  subject: string;
  body: string;
  schedule: string;
};

const INITIAL_INVITATIONS: InvitationItem[] = [
  {
    id: "inv-1",
    candidateName: "Radhiyya Akbar",
    initials: "RA",
    role: "Frontend Developer (Next.js)",
    location: "Sidoarjo, Jawa Timur",
    matchScore: 94,
    status: "Perlu Persetujuan",
    schedule: "Selasa, 30 Des 2026 · 10:00 WIB",
    subject:
      "Undangan Wawancara – Posisi Frontend Developer (Next.js) di PT Wowrack Indonesia",
    body: `Halo Radhiyya Akbar,

Terima kasih telah melamar posisi Frontend Developer (Next.js) di PT Wowrack Indonesia melalui Keriva. Berdasarkan peninjauan profil dan kecocokan skill Anda (94% Match), kami mengundang Anda untuk mengikuti sesi wawancara teknis bersama tim kami:

- Hari/Tanggal: Selasa, 30 Desember 2026
- Waktu: 10:00 WIB
- Format: Online (Google Meet – tautan akan dikirim setelah konfirmasi)

Silakan konfirmasi ketersediaan Anda melalui tombol Terima atau Tolak Undangan di dashboard Keriva.

Salam hangat,
Tim Rekrutmen PT Wowrack Indonesia`,
  },
  {
    id: "inv-2",
    candidateName: "Nadia Permata",
    initials: "NP",
    role: "Backend Developer",
    location: "Surabaya, Jawa Timur",
    matchScore: 91,
    status: "Perlu Persetujuan",
    schedule: "Rabu, 31 Des 2026 · 14:00 WIB",
    subject:
      "Undangan Wawancara – Posisi Backend Developer di PT Wowrack Indonesia",
    body: `Halo Nadia Permata,

Kami terkesan dengan pengalaman Anda dalam membangun arsitektur API dan database PostgreSQL. Kami ingin mengundang Anda untuk tahap wawancara bersama Engineering Lead kami pada:

- Hari/Tanggal: Rabu, 31 Desember 2026
- Waktu: 14:00 WIB
- Format: Online Video Call

Mohon konfirmasi kehadiran Anda melalui Keriva.

Salam,
Tim Rekrutmen PT Wowrack Indonesia`,
  },
  {
    id: "inv-3",
    candidateName: "Dimas Pratama",
    initials: "DP",
    role: "DevOps Engineer",
    location: "Jakarta Selatan",
    matchScore: 89,
    status: "Terkirim",
    schedule: "Kamis, 1 Jan 2027 · 11:00 WIB",
    subject:
      "Undangan Wawancara Teknis – DevOps Engineer di PT Wowrack Indonesia",
    body: `Halo Dimas Pratama,

Selamat! Profil Anda lolos tahap penyaringan AI Talent Matching untuk posisi DevOps Engineer. Kami mengundang Anda untuk wawancara pada Kamis, 1 Januari 2027 pukul 11:00 WIB.

Salam hangat,
Tim Rekrutmen PT Wowrack Indonesia`,
  },
  {
    id: "inv-4",
    candidateName: "Sinta Dewi",
    initials: "SD",
    role: "Database Engineer",
    location: "Bandung, Jawa Barat",
    matchScore: 88,
    status: "Diterima",
    schedule: "Jumat, 2 Jan 2027 · 09:30 WIB",
    subject:
      "Undangan Wawancara – Database Engineer di PT Wowrack Indonesia",
    body: `Halo Sinta Dewi,

Terima kasih telah mengonfirmasi undangan wawancara untuk posisi Database Engineer pada Jumat, 2 Januari 2027 pukul 09:30 WIB. Sampai bertemu di sesi wawancara!

Salam,
Tim Rekrutmen PT Wowrack Indonesia`,
  },
];

const STATUS_FILTERS: Array<"Semua" | InvitationStatus> = [
  "Semua",
  "Perlu Persetujuan",
  "Terkirim",
  "Diterima",
  "Ditolak",
];

export default function UndanganAiPage() {
  const [invitations, setInvitations] =
    useState<InvitationItem[]>(INITIAL_INVITATIONS);
  const [selectedId, setSelectedId] = useState<string>(INITIAL_INVITATIONS[0].id);
  const [statusFilter, setStatusFilter] = useState<"Semua" | InvitationStatus>(
    "Semua"
  );
  const [sentNotice, setSentNotice] = useState<string | null>(null);

  const filteredInvitations = useMemo(() => {
    return invitations.filter(
      (item) => statusFilter === "Semua" || item.status === statusFilter
    );
  }, [invitations, statusFilter]);

  const activeInvitation =
    invitations.find((item) => item.id === selectedId) ??
    filteredInvitations[0] ??
    invitations[0];

  const handleUpdateDraft = (
    id: string,
    field: "subject" | "body",
    value: string
  ) => {
    setInvitations((prev) =>
      prev.map((item) => (item.id === id ? { ...item, [field]: value } : item))
    );
  };

  const handleApproveAndSend = (id: string) => {
    const target = invitations.find((item) => item.id === id);
    setInvitations((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, status: "Terkirim" } : item
      )
    );
    if (target) {
      setSentNotice(
        `Undangan wawancara untuk ${target.candidateName} telah disetujui dan dikirim.`
      );
    }
  };

  const handleRegenerateDraft = (id: string) => {
    setInvitations((prev) =>
      prev.map((item) =>
        item.id === id
          ? {
              ...item,
              body: `Halo ${item.candidateName},\n\nKami dari tim rekrutmen PT Wowrack Indonesia sangat tertarik dengan profil dan keahlian Anda untuk posisi ${item.role} (${item.matchScore}% kecocokan AI). Kami mengundang Anda untuk berdiskusi lebih lanjut pada ${item.schedule}.\n\nSilakan pilih Terima atau Tolak undangan melalui notifikasi akun Keriva Anda.\n\nSalam hormat,\nTim HRD PT Wowrack Indonesia`,
            }
          : item
      )
    );
    setSentNotice("Draf email undangan baru saja diperbarui oleh AI.");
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
                Undangan AI
              </h1>
              <p className="mt-0.5 text-xs text-slate-500 sm:text-sm">
                Tinjau draf email undangan yang disusun AI, sesuaikan pesan,
                lalu setujui sebelum dikirim ke kandidat.
              </p>
            </div>
          </div>
        </header>

        {/* Status Filter Pills */}
        <div className="mt-6 flex flex-wrap items-center gap-2">
          {STATUS_FILTERS.map((status) => {
            const active = statusFilter === status;
            return (
              <button
                key={status}
                type="button"
                onClick={() => setStatusFilter(status)}
                className={`cursor-pointer rounded-full border px-4 py-1.5 text-xs font-semibold transition-all ${
                  active
                    ? "border-slate-900 bg-slate-900 text-white"
                    : "border-slate-200 bg-white text-slate-600 hover:border-blue-300 hover:text-blue-600"
                }`}
              >
                {status}
              </button>
            );
          })}
        </div>

        {sentNotice && (
          <div
            role="status"
            className="mt-4 flex items-center justify-between rounded-2xl border border-blue-100 bg-blue-50/80 px-4 py-3 text-xs font-semibold text-blue-700"
          >
            <span>{sentNotice}</span>
            <button
              type="button"
              onClick={() => setSentNotice(null)}
              className="cursor-pointer text-blue-500 hover:text-blue-800"
            >
              ×
            </button>
          </div>
        )}

        {/* 2-Column Workspace: Daftar Kandidat (Kiri) + Editor Email AI (Kanan) */}
        <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Kiri: Daftar Kandidat */}
          <div className="space-y-3 lg:col-span-5">
            {filteredInvitations.map((item) => {
              const selected = activeInvitation?.id === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setSelectedId(item.id);
                    setSentNotice(null);
                  }}
                  className={`w-full cursor-pointer rounded-2xl border p-4 text-left transition-all ${
                    selected
                      ? "border-blue-600 bg-white shadow-[0_10px_28px_rgba(37,99,235,0.08)]"
                      : "border-slate-200/80 bg-white hover:border-blue-200"
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-blue-50 text-xs font-bold text-blue-700">
                        {item.initials}
                      </div>
                      <div>
                        <p className="font-display text-sm font-bold text-slate-900">
                          {item.candidateName}
                        </p>
                        <p className="text-xs text-slate-500">{item.role}</p>
                      </div>
                    </div>

                    <span className="rounded-full bg-blue-50 px-2.5 py-0.5 text-[11px] font-bold text-blue-700">
                      {item.matchScore}% Match
                    </span>
                  </div>

                  <div className="mt-3 flex items-center justify-between text-[11px]">
                    <span className="text-slate-400">{item.schedule}</span>
                    <span
                      className={`rounded-md px-2 py-0.5 font-semibold ${
                        item.status === "Perlu Persetujuan"
                          ? "bg-amber-50 text-amber-700"
                          : item.status === "Terkirim"
                            ? "bg-blue-50 text-blue-700"
                            : item.status === "Diterima"
                              ? "bg-emerald-50 text-emerald-700"
                              : "bg-red-50 text-red-600"
                      }`}
                    >
                      {item.status}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Kanan: Review & Kirim Draf Email Undangan AI */}
          {activeInvitation && (
            <div className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-[0_8px_28px_rgba(15,23,42,0.03)] lg:col-span-7">
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-4">
                <div className="flex items-center gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-full bg-blue-600 text-sm font-bold text-white">
                    {activeInvitation.initials}
                  </div>
                  <div>
                    <h2 className="font-display text-base font-bold text-slate-900">
                      {activeInvitation.candidateName}
                    </h2>
                    <p className="text-xs text-slate-500">
                      {activeInvitation.role} · {activeInvitation.location}
                    </p>
                  </div>
                </div>

                <Link
                  href="/profil"
                  className="rounded-full border border-slate-200 px-3.5 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:border-blue-300 hover:text-blue-600"
                >
                  Lihat Profil &amp; CV
                </Link>
              </div>

              {/* Editor Email */}
              <div className="mt-5 space-y-4">
                <div>
                  <label
                    htmlFor="inv-subject"
                    className="mb-1.5 block text-xs font-bold text-slate-700"
                  >
                    Subjek Email
                  </label>
                  <input
                    id="inv-subject"
                    type="text"
                    value={activeInvitation.subject}
                    onChange={(e) =>
                      handleUpdateDraft(
                        activeInvitation.id,
                        "subject",
                        e.target.value
                      )
                    }
                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-500 focus:outline-none"
                  />
                </div>

                <div>
                  <div className="mb-1.5 flex items-center justify-between">
                    <label
                      htmlFor="inv-body"
                      className="text-xs font-bold text-slate-700"
                    >
                      Draf Email Undangan (Disusun AI)
                    </label>
                    <button
                      type="button"
                      onClick={() => handleRegenerateDraft(activeInvitation.id)}
                      className="cursor-pointer text-xs font-semibold text-blue-600 hover:underline"
                    >
                      ✦ Susun Ulang Draf AI
                    </button>
                  </div>
                  <textarea
                    id="inv-body"
                    rows={10}
                    value={activeInvitation.body}
                    onChange={(e) =>
                      handleUpdateDraft(
                        activeInvitation.id,
                        "body",
                        e.target.value
                      )
                    }
                    className="w-full rounded-2xl border border-slate-200 bg-slate-50/40 p-4 text-xs leading-relaxed text-slate-800 focus:border-blue-500 focus:bg-white focus:outline-none sm:text-sm"
                  />
                </div>
              </div>

              <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-5">
                <p className="text-xs text-slate-400">
                  Status:{" "}
                  <strong className="text-slate-700">
                    {activeInvitation.status}
                  </strong>
                </p>

                <button
                  type="button"
                  onClick={() => handleApproveAndSend(activeInvitation.id)}
                  className="cursor-pointer rounded-xl bg-blue-600 px-6 py-2.5 text-xs font-semibold text-white shadow-sm shadow-blue-600/20 transition-colors hover:bg-blue-700 sm:text-sm"
                >
                  {activeInvitation.status === "Perlu Persetujuan"
                    ? "Setujui & Kirim Undangan"
                    : "Kirim Ulang Undangan"}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
