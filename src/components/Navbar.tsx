"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";

const navLinks = [
  { label: "Home", mobileLabel: "Home", href: "/" },
  { label: "Cari Lowongan", mobileLabel: "Lowongan", href: "/cari-lowongan" },
  { label: "Industri", mobileLabel: "Industri", href: "/cari-industri" },
  { label: "Cari Profile", mobileLabel: "Profile", href: "/cari-profil" },
  { label: "Tentang", mobileLabel: "Tentang", href: "/tentang" },
];

function MobileNavIcon({ href }: { href: string }) {
  const cls = "h-4 w-4 shrink-0";
  if (href === "/") {
    return (
      <svg viewBox="0 0 24 24" fill="none" className={cls} stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M3 9.5L12 3l9 6.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1V9.5z" />
      </svg>
    );
  }
  if (href === "/cari-lowongan") {
    return (
      <svg viewBox="0 0 24 24" fill="none" className={cls} stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <rect x="2" y="7" width="20" height="14" rx="2" />
        <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" />
      </svg>
    );
  }
  if (href === "/cari-industri") {
    return (
      <svg viewBox="0 0 24 24" fill="none" className={cls} stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M3 21h18" />
        <path d="M5 21V5a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v16" />
        <path d="M15 21V9a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v12" />
      </svg>
    );
  }
  if (href === "/cari-profil") {
    return (
      <svg viewBox="0 0 24 24" fill="none" className={cls} stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
        <circle cx="9" cy="7" r="4" />
        <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
        <path d="M16 3.13a4 4 0 0 1 0 7.75" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 24 24" fill="none" className={cls} stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="12" cy="12" r="10" />
      <path d="M12 16v-4" />
      <path d="M12 8h.01" />
    </svg>
  );
}

const glassCapsule =
  "rounded-full border border-blue-100/80 bg-white/75 shadow-[0_8px_30px_rgba(37,99,235,0.08)] backdrop-blur-xl";

type SessionUser = {
  id: string;
  name: string;
  email: string;
  role?: string;
  profile?: { avatarUrl?: string | null } | null;
  companyProfile?: { logoUrl?: string | null } | null;
};

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const isCompanyPage = pathname.startsWith("/perusahaan");

  const [user, setUser] = useState<SessionUser | null>(null);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  // Ambil data sesi login; diulang tiap navigasi agar ikut ter-update setelah login/register.
  useEffect(() => {
    let isActive = true;

    fetch("/api/auth/me")
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { user: SessionUser | null } | null) => {
        if (isActive) setUser(data?.user ?? null);
      })
      .catch(() => {
        if (isActive) setUser(null);
      });

    return () => {
      isActive = false;
    };
  }, [pathname]);

  // Tutup dropdown saat klik di luar area menu.
  useEffect(() => {
    if (!isMenuOpen) return;

    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setIsMenuOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [isMenuOpen]);

  // Keluar dari sesi: hapus cookie di server, lalu perbarui tampilan.
  const handleLogout = async () => {
    setIsLoggingOut(true);
    try {
      await fetch("/api/auth/logout", { method: "POST" });
    } catch {
      // ABAIKAN kegagalan jaringan; tampilan tetap dikembalikan ke kondisi tamu.
    }
    setUser(null);
    setIsMenuOpen(false);
    setIsLoggingOut(false);
    router.replace("/");
    router.refresh();
  };

  return (
    <>
    <header className="fixed inset-x-0 top-4 z-50 px-3 sm:top-5 sm:px-6 lg:px-10">
      <nav
        aria-label="Navigasi utama"
        className="mx-auto flex max-w-7xl items-center justify-between gap-2 sm:gap-3"
      >
        {/* Kapsul Kiri: Logo Keriva dalam kapsul glass putih */}
        <Link
          href="/"
          className={`${glassCapsule} flex shrink-0 items-center px-3.5 py-1.5 transition-all hover:border-blue-200 hover:bg-white/90 sm:px-5 sm:py-2`}
        >
          <Image
            src="/LogoKerivaBlack.png"
            alt="Keriva"
            width={160}
            height={48}
            priority
            className="h-6 w-auto object-contain sm:h-8"
          />
        </Link>

        {/* Kapsul Tengah: Navigasi */}
        <ul
          className={`${glassCapsule} font-display hidden items-center gap-6 px-7 py-2.5 md:flex`}
        >
          {navLinks.map((item) => {
            const active =
              item.href === "/"
                ? pathname === "/"
                : pathname === item.href ||
                  pathname.startsWith(`${item.href}/`);
            return (
              <li key={item.label}>
                <Link
                  href={item.href}
                  className={`text-sm tracking-[-0.01em] transition-colors ${
                    active
                      ? "font-semibold text-blue-600"
                      : "font-medium text-slate-600 hover:text-blue-600"
                  }`}
                >
                  {item.label}
                </Link>
              </li>
            );
          })}
        </ul>

        {/* Kapsul Kanan: Daftar / Masuk & Untuk Perusahaan */}
        <div
          className={`${glassCapsule} font-display flex shrink-0 items-center gap-1 p-1 sm:gap-1.5 sm:p-1.5`}
        >
          {user ? (
            <div ref={menuRef} className="relative">
              <button
                type="button"
                onClick={() => setIsMenuOpen((prev) => !prev)}
                aria-haspopup="menu"
                aria-expanded={isMenuOpen}
                className={`flex cursor-pointer items-center gap-2 rounded-full py-1 pl-1.5 pr-3.5 text-sm font-medium tracking-[-0.01em] transition-colors ${
                  isMenuOpen
                    ? "bg-blue-50 text-blue-700"
                    : "text-slate-700 hover:bg-blue-50/80 hover:text-blue-600"
                }`}
              >
                <span className="flex h-6 w-6 shrink-0 items-center justify-center overflow-hidden rounded-full bg-blue-600 text-[11px] font-bold text-white shadow-sm shadow-blue-600/20">
                  {user.profile?.avatarUrl || user.companyProfile?.logoUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={
                        (user.role === "COMPANY"
                          ? user.companyProfile?.logoUrl
                          : user.profile?.avatarUrl) ||
                        user.profile?.avatarUrl ||
                        user.companyProfile?.logoUrl ||
                        ""
                      }
                      alt={user.name}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    user.name
                      .split(/\s+/)
                      .filter(Boolean)
                      .slice(0, 2)
                      .map((w) => w[0]?.toUpperCase() ?? "")
                      .join("") || "U"
                  )}
                </span>
                <span className="max-w-[6.5rem] truncate sm:max-w-[9rem]">{user.name}</span>
                <svg
                  width="14"
                  height="14"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                  className={`text-slate-400 transition-transform duration-200 ${
                    isMenuOpen ? "rotate-180 text-blue-600" : ""
                  }`}
                >
                  <path d="m6 9 6 6 6-6" />
                </svg>
              </button>

              {isMenuOpen && (
                <div
                  role="menu"
                  className="absolute right-0 mt-3 w-60 overflow-hidden rounded-2xl border border-slate-200/80 bg-white/95 p-2 shadow-[0_18px_45px_rgba(15,23,42,0.12)] ring-1 ring-blue-100/50 backdrop-blur-xl"
                >
                  <div className="mb-1.5 flex items-center gap-2.5 rounded-xl bg-slate-50/90 px-3 py-2.5">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center overflow-hidden rounded-full bg-blue-600 text-xs font-bold text-white">
                      {user.profile?.avatarUrl || user.companyProfile?.logoUrl ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={
                            (user.role === "COMPANY"
                              ? user.companyProfile?.logoUrl
                              : user.profile?.avatarUrl) ||
                            user.profile?.avatarUrl ||
                            user.companyProfile?.logoUrl ||
                            ""
                          }
                          alt={user.name}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        user.name
                          .split(/\s+/)
                          .filter(Boolean)
                          .slice(0, 2)
                          .map((w) => w[0]?.toUpperCase() ?? "")
                          .join("") || "U"
                      )}
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-xs font-bold text-slate-900">
                        {user.name}
                      </p>
                      <p className="truncate text-[11px] text-slate-500">
                        {user.email}
                      </p>
                    </div>
                  </div>

                  <Link
                    href={
                      user.role === "COMPANY"
                        ? "/perusahaan/dashboard"
                        : "/profil"
                    }
                    role="menuitem"
                    onClick={() => setIsMenuOpen(false)}
                    className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium tracking-[-0.01em] text-slate-700 transition-colors hover:bg-blue-50 hover:text-blue-600"
                  >
                    {user.role === "COMPANY" ? (
                      <svg
                        width="16"
                        height="16"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden="true"
                      >
                        <rect x="3" y="3" width="7" height="7" rx="1" />
                        <rect x="14" y="3" width="7" height="7" rx="1" />
                        <rect x="3" y="14" width="7" height="7" rx="1" />
                        <rect x="14" y="14" width="7" height="7" rx="1" />
                      </svg>
                    ) : (
                      <svg
                        width="16"
                        height="16"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden="true"
                      >
                        <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                        <circle cx="12" cy="7" r="4" />
                      </svg>
                    )}
                    <span>
                      {user.role === "COMPANY" ? "Dashboard" : "Profile"}
                    </span>
                  </Link>

                  {user.role !== "COMPANY" && (
                    <Link
                      href="/lamaran-saya"
                      role="menuitem"
                      onClick={() => setIsMenuOpen(false)}
                      className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium tracking-[-0.01em] text-slate-700 transition-colors hover:bg-blue-50 hover:text-blue-600"
                    >
                      <svg
                        width="16"
                        height="16"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden="true"
                      >
                        <rect x="2" y="7" width="20" height="14" rx="2" />
                        <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" />
                      </svg>
                      <span>Lamaran Saya</span>
                    </Link>
                  )}

                  <div className="my-1.5 h-px bg-slate-100" />

                  <button
                    type="button"
                    role="menuitem"
                    onClick={handleLogout}
                    disabled={isLoggingOut}
                    className="flex w-full cursor-pointer items-center gap-2.5 rounded-xl px-3 py-2 text-left text-sm font-medium tracking-[-0.01em] text-slate-600 transition-colors hover:bg-red-50 hover:text-red-600 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    <svg
                      width="16"
                      height="16"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                    >
                      <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                      <polyline points="16 17 21 12 16 7" />
                      <line x1="21" y1="12" x2="9" y2="12" />
                    </svg>
                    <span>{isLoggingOut ? "Keluar..." : "Logout"}</span>
                  </button>
                </div>
              )}
            </div>
          ) : (
            <Link
              href={isCompanyPage ? "/perusahaan/login" : "/login"}
              className="rounded-full px-3 py-1.5 text-xs font-medium tracking-[-0.01em] whitespace-nowrap text-slate-700 transition-colors hover:bg-blue-50/80 hover:text-blue-600 sm:px-4 sm:text-sm"
            >
              <span className="sm:hidden">Masuk</span>
              <span className="hidden sm:inline">Daftar / Masuk</span>
            </Link>
          )}
          {!user && (
            <Link
              href={isCompanyPage ? "/perusahaan/register" : "/perusahaan"}
              className="rounded-full bg-blue-600 px-3 py-1.5 text-xs font-semibold tracking-[-0.01em] whitespace-nowrap text-white shadow-sm shadow-blue-600/25 transition-all hover:bg-blue-700 sm:px-4 sm:text-sm"
            >
              <span className="sm:hidden">Perusahaan</span>
              <span className="hidden sm:inline">Untuk Perusahaan</span>
            </Link>
          )}
        </div>
      </nav>
    </header>

    {/* Mobile Bottom Floating Capsule Navbar */}
    {!isCompanyPage && (
      <nav
        aria-label="Navigasi mobile"
        className="fixed inset-x-0 bottom-4 z-50 flex justify-center px-3 md:hidden"
      >
        <ul className="flex w-full max-w-sm items-center justify-between gap-1 rounded-full border border-blue-100/90 bg-white/88 p-1.5 shadow-[0_12px_34px_rgba(37,99,235,0.14)] backdrop-blur-xl">
          {navLinks.map((item) => {
            const active =
              item.href === "/"
                ? pathname === "/"
                : pathname === item.href ||
                  pathname.startsWith(`${item.href}/`);
            return (
              <li key={item.label} className="flex-1">
                <Link
                  href={item.href}
                  className={`flex flex-col items-center justify-center gap-0.5 rounded-full py-1.5 text-[10px] font-semibold tracking-[-0.01em] transition-all ${
                    active
                      ? "bg-blue-600 text-white shadow-sm shadow-blue-600/25"
                      : "text-slate-600 hover:bg-blue-50/70 hover:text-blue-600"
                  }`}
                >
                  <MobileNavIcon href={item.href} />
                  <span>{item.mobileLabel}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    )}
    </>
  );
}
