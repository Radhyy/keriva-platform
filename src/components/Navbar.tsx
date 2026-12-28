"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";

const navLinks = [
  { label: "Cari Lowongan", href: "/cari-lowongan" },
  { label: "Industri", href: "/#industri" },
  { label: "Pencari Kerja", href: "/#pencari-kerja" },
  { label: "Tentang", href: "/#tentang" },
];

const glassCapsule =
  "rounded-full border border-blue-100/80 bg-white/75 shadow-[0_8px_30px_rgba(37,99,235,0.08)] backdrop-blur-xl";

export function Navbar() {
  const pathname = usePathname();
  const isCompanyPage = pathname.startsWith("/perusahaan");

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
          <Link
            href={isCompanyPage ? "/perusahaan/login" : "/login"}
            className="rounded-full px-4 py-1.5 text-sm font-medium tracking-[-0.01em] text-slate-700 transition-colors hover:bg-blue-50/80 hover:text-blue-600"
          >
            Daftar / Masuk
          </Link>
          <Link
            href={isCompanyPage ? "/perusahaan/register" : "/perusahaan"}
            className="rounded-full bg-blue-600 px-4 py-1.5 text-sm font-semibold tracking-[-0.01em] text-white shadow-sm shadow-blue-600/25 transition-all hover:bg-blue-700"
          >
            Untuk Perusahaan
          </Link>
        </div>
      </nav>
    </header>
  );
}
