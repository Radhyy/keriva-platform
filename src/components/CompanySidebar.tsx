"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useState } from "react";

type CompanyAccount = {
  name: string;
  picName: string | null;
  logoUrl: string | null;
};

function initials(value: string) {
  return value
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0]?.toUpperCase() ?? "")
    .join("");
}

function SidebarIcon({ name }: { name: string }) {
  const cls = "h-4 w-4 shrink-0";
  switch (name) {
    case "grid":
      return (
        <svg viewBox="0 0 24 24" fill="none" className={cls} stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <rect x="3" y="3" width="7" height="7" rx="1" />
          <rect x="14" y="3" width="7" height="7" rx="1" />
          <rect x="3" y="14" width="7" height="7" rx="1" />
          <rect x="14" y="14" width="7" height="7" rx="1" />
        </svg>
      );
    case "briefcase":
      return (
        <svg viewBox="0 0 24 24" fill="none" className={cls} stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <rect x="2" y="7" width="20" height="14" rx="2" />
          <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" />
        </svg>
      );
    case "spark":
      return (
        <svg viewBox="0 0 24 24" fill="none" className={cls} stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M12 3l2.2 5.8L20 11l-5.8 2.2L12 19l-2.2-5.8L4 11l5.8-2.2L12 3z" />
        </svg>
      );
    case "mail":
      return (
        <svg viewBox="0 0 24 24" fill="none" className={cls} stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <rect x="2" y="4" width="20" height="16" rx="2" />
          <path d="M22 7l-10 6L2 7" />
        </svg>
      );
    case "users":
      return (
        <svg viewBox="0 0 24 24" fill="none" className={cls} stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
          <circle cx="9" cy="7" r="4" />
          <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
          <path d="M16 3.13a4 4 0 0 1 0 7.75" />
        </svg>
      );
    case "target":
      return (
        <svg viewBox="0 0 24 24" fill="none" className={cls} stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <circle cx="12" cy="12" r="9" />
          <circle cx="12" cy="12" r="5" />
          <circle cx="12" cy="12" r="1.5" />
        </svg>
      );
    case "layers":
      return (
        <svg viewBox="0 0 24 24" fill="none" className={cls} stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <polygon points="12 2 2 7 12 12 22 7 12 2" />
          <polyline points="2 17 12 22 22 17" />
          <polyline points="2 12 12 17 22 12" />
        </svg>
      );
    case "chart":
      return (
        <svg viewBox="0 0 24 24" fill="none" className={cls} stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <line x1="18" y1="20" x2="18" y2="10" />
          <line x1="12" y1="20" x2="12" y2="4" />
          <line x1="6" y1="20" x2="6" y2="14" />
        </svg>
      );
    case "bell":
      return (
        <svg viewBox="0 0 24 24" fill="none" className={cls} stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
          <path d="M13.73 21a2 2 0 0 1-3.46 0" />
        </svg>
      );
    case "settings":
      return (
        <svg viewBox="0 0 24 24" fill="none" className={cls} stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <circle cx="12" cy="12" r="3" />
          <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09a1.65 1.65 0 0 0 1.51-1 1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33h.09a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82v.09a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 24 24" fill="none" className={cls} stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <circle cx="12" cy="12" r="10" />
          <path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3" />
          <line x1="12" y1="17" x2="12.01" y2="17" />
        </svg>
      );
  }
}

const PRIMARY_ITEMS = [
  { label: "Overview", icon: "grid", href: "/perusahaan/dashboard" },
  {
    label: "Lowongan Saya",
    icon: "briefcase",
    href: "/perusahaan/lowongan-saya",
  },
  {
    label: "AI Job Decomposer",
    icon: "spark",
    href: "/perusahaan/ai-job-decomposer",
  },
  {
    label: "Undangan AI",
    icon: "mail",
    href: "/perusahaan/undangan-ai",
  },
];

const ANALYSIS_ITEMS = [
  { label: "Kandidat & Pelamar", icon: "users", href: "/perusahaan/kandidat" },
  {
    label: "AI Talent Matching",
    icon: "target",
    href: "/perusahaan/ai-talent-matching",
  },
  {
    label: "Skill Gap Insights",
    icon: "layers",
    href: "/perusahaan/skill-gap-insights",
  },
  {
    label: "Statistik Rekrutmen",
    icon: "chart",
    href: "/perusahaan/statistik-rekrutmen",
  },
];

export function CompanySidebar() {
  const pathname = usePathname();
  const [account, setAccount] = useState<CompanyAccount | null>(null);

  // Nama perusahaan diambil dari akun yang dipakai login.
  const loadAccount = useCallback(() => {
    fetch("/api/auth/me", { cache: "no-store" })
      .then((response) => (response.ok ? response.json() : null))
      .then(
        (
          data: {
            user?: {
              name?: string;
              picName?: string | null;
              companyProfile?: { logoUrl?: string | null } | null;
            };
          } | null
        ) => {
          if (!data?.user?.name) return;
          setAccount({
            name: data.user.name,
            picName: data.user.picName ?? null,
            logoUrl: data.user.companyProfile?.logoUrl ?? null,
          });
        }
      )
      .catch(() => {
        // Abaikan: sidebar tetap menampilkan placeholder.
      });
  }, []);

  useEffect(() => {
    loadAccount();
  }, [loadAccount]);

  const accountName = account?.name ?? "Belum masuk";
  const accountSubtitle = account
    ? (account.picName ?? "Portal Perusahaan")
    : "Masuk ke portal perusahaan";

  const isItemActive = (href: string) =>
    pathname === href || pathname.startsWith(`${href}/`);

  return (
    <aside className="hidden w-64 shrink-0 flex-col justify-between border-r border-slate-200/80 bg-white px-4 py-5 lg:sticky lg:top-0 lg:flex lg:h-screen lg:overflow-y-auto">
      <div>
        {/* Brand Logo */}
        <div className="flex items-center justify-between px-2">
          <Link href="/perusahaan" className="inline-flex items-center">
            <Image
              src="/KerivaLogoNewblack.png"
              alt="Keriva"
              width={120}
              height={34}
              priority
              className="h-6 w-auto object-contain"
            />
          </Link>
          <span className="rounded-lg border border-slate-200 p-1.5 text-slate-400">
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
              <rect x="3" y="3" width="18" height="18" rx="2" />
              <line x1="9" y1="3" x2="9" y2="21" />
            </svg>
          </span>
        </div>

        {/* Search */}
        <div className="mt-5 flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2 text-xs text-slate-400">
          <span className="flex items-center gap-2">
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
              <circle cx="11" cy="11" r="7" />
              <path d="M21 21l-4.35-4.35" />
            </svg>
            Cari kandidat / lowongan
          </span>
          <kbd className="rounded border border-slate-200 bg-white px-1.5 py-0.5 text-[10px] font-semibold text-slate-500">
            ⌘K
          </kbd>
        </div>

        {/* Primary Menu */}
        <nav aria-label="Menu utama perusahaan" className="mt-5 space-y-1">
          {PRIMARY_ITEMS.map((item) => {
            const active = isItemActive(item.href);
            return (
              <Link
                key={item.label}
                href={item.href}
                className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-xs font-semibold transition-all ${
                  active
                    ? "bg-slate-900 text-white shadow-sm"
                    : "text-slate-600 hover:bg-slate-100/80 hover:text-slate-900"
                }`}
              >
                <SidebarIcon name={item.icon} />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        {/* Analisis Group */}
        <p className="mt-6 px-3 text-[11px] font-semibold text-slate-400">
          Analisis
        </p>
        <nav aria-label="Menu analisis" className="mt-2 space-y-1">
          {ANALYSIS_ITEMS.map((item) => {
            const active = isItemActive(item.href);
            return (
              <Link
                key={item.label}
                href={item.href}
                className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-xs font-semibold transition-all ${
                  active
                    ? "bg-slate-900 text-white shadow-sm"
                    : "text-slate-600 hover:bg-slate-100/80 hover:text-slate-900"
                }`}
              >
                <SidebarIcon name={item.icon} />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>

      {/* Bottom Menu & User */}
      <div className="mt-6 space-y-1 border-t border-slate-100 pt-4">
        <Link
          href="/perusahaan/notifikasi"
          className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-xs font-semibold transition-all ${
            pathname.startsWith("/perusahaan/notifikasi")
              ? "bg-slate-900 text-white shadow-sm"
              : "text-slate-600 hover:bg-slate-100/80 hover:text-slate-900"
          }`}
        >
          <span className="flex items-center gap-3">
            <SidebarIcon name="bell" />
            <span>Notifikasi</span>
          </span>
          <span className="rounded-full bg-blue-600 px-2 py-0.5 text-[10px] font-bold text-white">
            3
          </span>
        </Link>

        <Link
          href="/perusahaan/profil"
          className={`flex w-full items-center gap-3 rounded-xl px-3 py-2 text-xs font-semibold transition-all ${
            pathname.startsWith("/perusahaan/profil")
              ? "bg-slate-900 text-white shadow-sm"
              : "text-slate-600 hover:bg-slate-100/80 hover:text-slate-900"
          }`}
        >
          <SidebarIcon name="settings" />
          <span>Profil Perusahaan</span>
        </Link>

        <Link
          href="/perusahaan"
          className="flex w-full items-center gap-3 rounded-xl px-3 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100/80 hover:text-slate-900"
        >
          <SidebarIcon name="help" />
          <span>Halaman Utama</span>
        </Link>

        {/* Company User Pill */}
        <div className="mt-3 flex items-center justify-between rounded-2xl border border-slate-100 bg-slate-50/70 px-3 py-2.5">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center overflow-hidden rounded-full bg-blue-600 text-xs font-bold text-white">
              {account?.logoUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={account.logoUrl}
                  alt={`Logo ${accountName}`}
                  className="h-full w-full object-cover"
                />
              ) : (
                initials(accountName)
              )}
            </div>
            <div>
              <p className="font-display text-xs font-bold text-slate-900">
                {accountName}
              </p>
              <p className="text-[10px] text-slate-500">{accountSubtitle}</p>
            </div>
          </div>
          <span className="text-slate-400">⋯</span>
        </div>
      </div>
    </aside>
  );
}
