"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";

export const PROFILE_REMINDER_SESSION_KEY = "keriva_hide_profile_reminder";

type ProfileReminderModalProps = {
  completeness: number;
  onClose: () => void;
};

/**
 * Jendela notifikasi pengingat kelengkapan profil (< 80%).
 * Mendukung opsi "Jangan tampilkan lagi" selama 1 sesi (sessionStorage).
 */
export function ProfileReminderModal({
  completeness,
  onClose,
}: ProfileReminderModalProps) {
  const [dontShowAgain, setDontShowAgain] = useState(false);

  const handleDismiss = () => {
    if (dontShowAgain && typeof window !== "undefined") {
      try {
        window.sessionStorage.setItem(PROFILE_REMINDER_SESSION_KEY, "1");
      } catch {
        // Abaikan jika sessionStorage tidak tersedia.
      }
    }
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="profile-reminder-title"
      onClick={handleDismiss}
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-4 backdrop-blur-sm"
    >
      <div
        onClick={(event) => event.stopPropagation()}
        className="relative w-full max-w-[440px] overflow-hidden rounded-[2rem] border border-slate-200/80 bg-white shadow-[0_24px_70px_rgba(15,23,42,0.22)]"
      >
        {/* Header Gradient + Efek Garis Melengkung + Logo */}
        <div className="relative flex h-40 items-center justify-center bg-gradient-to-b from-blue-500/60 via-sky-300/40 to-white">
          {/* SVG Efek Garis Simetris seperti Referensi */}
          <svg
            viewBox="0 0 440 160"
            fill="none"
            className="pointer-events-none absolute inset-0 h-full w-full"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            {/* Garis horizontal tengah */}
            <line
              x1="0"
              y1="80"
              x2="440"
              y2="80"
              stroke="rgba(29, 78, 216, 0.26)"
              strokeWidth="1.2"
            />
            {/* Kiri: lengkungan atas & bawah */}
            <path
              d="M 0 30 H 84 Q 100 30 100 46 V 64 Q 100 80 116 80"
              stroke="rgba(29, 78, 216, 0.24)"
              strokeWidth="1.2"
            />
            <path
              d="M 0 54 H 134 Q 150 54 150 67 V 67 Q 150 80 166 80"
              stroke="rgba(29, 78, 216, 0.24)"
              strokeWidth="1.2"
            />
            <path
              d="M 0 130 H 84 Q 100 130 100 114 V 96 Q 100 80 116 80"
              stroke="rgba(29, 78, 216, 0.18)"
              strokeWidth="1.2"
            />
            <path
              d="M 0 106 H 134 Q 150 106 150 93 V 93 Q 150 80 166 80"
              stroke="rgba(29, 78, 216, 0.18)"
              strokeWidth="1.2"
            />
            {/* Kanan: lengkungan atas & bawah */}
            <path
              d="M 440 30 H 356 Q 340 30 340 46 V 64 Q 340 80 324 80"
              stroke="rgba(29, 78, 216, 0.24)"
              strokeWidth="1.2"
            />
            <path
              d="M 440 54 H 306 Q 290 54 290 67 V 67 Q 290 80 274 80"
              stroke="rgba(29, 78, 216, 0.24)"
              strokeWidth="1.2"
            />
            <path
              d="M 440 130 H 356 Q 340 130 340 114 V 96 Q 340 80 324 80"
              stroke="rgba(29, 78, 216, 0.18)"
              strokeWidth="1.2"
            />
            <path
              d="M 440 106 H 306 Q 290 106 290 93 V 93 Q 290 80 274 80"
              stroke="rgba(29, 78, 216, 0.18)"
              strokeWidth="1.2"
            />
          </svg>

          {/* Tombol Tutup */}
          <button
            type="button"
            onClick={handleDismiss}
            aria-label="Tutup pengingat"
            className="absolute right-4 top-4 z-10 flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-slate-600 transition-colors hover:bg-white/70 hover:text-slate-900"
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
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>

          {/* Logo Tengah dengan Border Pembungkus */}
          <div className="relative z-10 flex h-16 w-16 items-center justify-center rounded-2xl border border-slate-200/90 bg-white p-3 shadow-[0_10px_28px_rgba(15,23,42,0.10)] ring-4 ring-white/60">
            <Image
              src="/LogoOnlyNoText.png"
              alt="Logo Keriva"
              width={44}
              height={44}
              className="h-full w-full object-contain"
            />
          </div>
        </div>

        {/* Konten Teks & Tombol */}
        <div className="px-7 pb-7 pt-1 text-center">
          <div className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-3.5 py-1 text-[11px] font-semibold text-slate-600">
            <span>Progres Profil Kamu:</span>
            <span className="text-blue-600">{completeness}%</span>
          </div>

          <h2
            id="profile-reminder-title"
            className="mt-4 font-display text-2xl font-bold tracking-tight text-slate-900"
          >
            Lengkapi Profilmu
          </h2>

          <p className="mt-2.5 text-sm leading-relaxed text-slate-600">
            Lengkapi data diri, riwayat karier, proyek, dan sertifikasimu
            hingga minimal <strong className="text-slate-900">80%</strong> agar
            lebih mudah direkomendasikan ke{" "}
            <strong className="text-slate-900">perusahaan terbaik</strong>.
          </p>

          <div className="mt-6 space-y-2.5">
            <Link
              href="/buat-cv"
              onClick={handleDismiss}
              className="group flex w-full items-center justify-center gap-2 rounded-full border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-700 transition-all duration-200 hover:-translate-y-0.5 hover:border-blue-300 hover:bg-blue-50/50 hover:text-blue-700 hover:shadow-md hover:shadow-blue-500/10 active:scale-[0.98]"
            >
              <span>Sekalian Buat CV ATS Otomatis</span>
              <svg
                viewBox="0 0 24 24"
                fill="none"
                className="h-3.5 w-3.5 text-slate-400 transition-all duration-200 group-hover:translate-x-0.5 group-hover:text-blue-600"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M5 12h14" />
                <path d="m12 5 7 7-7 7" />
              </svg>
            </Link>

            <button
              type="button"
              onClick={handleDismiss}
              className="group relative flex w-full cursor-pointer items-center justify-between overflow-hidden rounded-full bg-blue-600 py-2 pl-6 pr-2 text-sm font-semibold text-white shadow-md shadow-blue-600/25 transition-all duration-200 hover:-translate-y-0.5 hover:bg-blue-700 hover:shadow-lg hover:shadow-blue-600/40 active:scale-[0.98]"
            >
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-0 -left-1/3 w-1/3 -skew-x-12 bg-gradient-to-r from-transparent via-white/25 to-transparent transition-transform duration-700 ease-out group-hover:translate-x-[420%]"
              />
              <span className="relative flex-1 text-center">
                Lengkapi Profil Sekarang
              </span>
              <span className="relative flex h-8 w-8 items-center justify-center rounded-full bg-white/95 text-blue-600 shadow-xs transition-transform duration-200 group-hover:translate-x-0.5 group-hover:scale-105">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5"
                  stroke="currentColor"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <polyline points="9 18 15 12 9 6" />
                </svg>
              </span>
            </button>
          </div>

          <label className="mt-4 inline-flex cursor-pointer items-center gap-2 text-xs text-slate-500 select-none hover:text-slate-700">
            <input
              type="checkbox"
              checked={dontShowAgain}
              onChange={(e) => setDontShowAgain(e.target.checked)}
              className="h-3.5 w-3.5 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
            />
            <span>Jangan tampilkan lagi</span>
          </label>
        </div>
      </div>
    </div>
  );
}
