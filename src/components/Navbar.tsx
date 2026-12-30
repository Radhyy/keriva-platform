"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";

const navLinks = [
  { label: "Cari Lowongan", href: "/cari-lowongan" },
  { label: "Industri", href: "/#industri" },
  { label: "Cari Profile", href: "/cari-profil" },
  { label: "Tentang", href: "/tentang" },
];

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
    <header className="fixed inset-x-0 top-5 z-50 px-4 sm:px-6 lg:px-10">
      <nav
        aria-label="Navigasi utama"
        className="mx-auto flex max-w-7xl items-center justify-between gap-3"
      >
        {/* Kapsul Kiri: Logo Keriva dalam kapsul glass putih */}
        <Link
          href="/"
          className={`${glassCapsule} flex items-center px-5 py-2 transition-all hover:border-blue-200 hover:bg-white/90`}
        >
          <Image
            src="/KerivaLogoNewblack.png"
            alt="Keriva"
            width={160}
            height={48}
            priority
            className="h-7 w-auto object-contain sm:h-8"
          />
        </Link>

        {/* Kapsul Tengah: Navigasi */}
        <ul
          className={`${glassCapsule} font-display hidden items-center gap-7 px-7 py-2.5 md:flex`}
        >
          {navLinks.map((item) => (
            <li key={item.label}>
              <Link
                href={item.href}
                className="text-sm font-medium tracking-[-0.01em] text-slate-600 transition-colors hover:text-blue-600"
              >
                {item.label}
              </Link>
            </li>
          ))}
        </ul>

        {/* Kapsul Kanan: Daftar / Masuk & Untuk Perusahaan */}
        <div
          className={`${glassCapsule} font-display flex items-center gap-1.5 p-1.5`}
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
                <span className="max-w-[9rem] truncate">{user.name}</span>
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
              className="rounded-full px-4 py-1.5 text-sm font-medium tracking-[-0.01em] text-slate-700 transition-colors hover:bg-blue-50/80 hover:text-blue-600"
            >
              Daftar / Masuk
            </Link>
          )}
          {!user && (
            <Link
              href={isCompanyPage ? "/perusahaan/register" : "/perusahaan"}
              className="rounded-full bg-blue-600 px-4 py-1.5 text-sm font-semibold tracking-[-0.01em] text-white shadow-sm shadow-blue-600/25 transition-all hover:bg-blue-700"
            >
              Untuk Perusahaan
            </Link>
          )}
        </div>
      </nav>
    </header>
  );
}
