import Image from "next/image";
import Link from "next/link";

const footerLinks = [
  {
    title: "Fitur AI",
    links: [
      { label: "AI Job Decomposer", href: "#industri" },
      { label: "AI Talent Matching", href: "#pencari-kerja" },
      { label: "AI Skill Gap Analyzer", href: "#fitur" },
      { label: "AI CV Agent", href: "#fitur" },
    ],
  },
  {
    title: "Platform",
    links: [
      { label: "Untuk Industri", href: "#industri" },
      { label: "Untuk Pencari Kerja", href: "#pencari-kerja" },
      { label: "Lowongan Terbaru", href: "#pencari-kerja" },
      { label: "Alur Karier", href: "#fitur" },
    ],
  },
  {
    title: "Perusahaan",
    links: [
      { label: "Tentang Keriva", href: "#tentang" },
      { label: "Login", href: "#login" },
      { label: "Register", href: "#register" },
      { label: "Hubungi Kami", href: "#tentang" },
    ],
  },
];

export function Footer() {
  return (
    <footer
      id="tentang"
      className="border-t border-slate-100 bg-white text-slate-600"
    >
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-16 lg:px-10">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
          {/* Brand & Deskripsi */}
          <div className="lg:col-span-5">
            <Link href="/" className="inline-flex items-center">
              <Image
                src="/KerivaLogoNewblack.png"
                alt="Keriva"
                width={150}
                height={44}
                className="h-7 w-auto object-contain"
              />
            </Link>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-slate-500">
              Platform rekrutmen berbasis AI yang membantu industri menyusun
              struktur tim secara otomatis dan memandu pencari kerja menutup
              celah skill hingga siap melamar.
            </p>

            {/* Social Media */}
            <div className="mt-6 flex items-center gap-2.5">
              <a
                href="#linkedin"
                aria-label="LinkedIn Keriva"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 text-slate-500 transition-colors hover:border-blue-200 hover:bg-blue-50/60 hover:text-blue-600"
              >
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  className="h-4 w-4"
                  stroke="currentColor"
                  strokeWidth="1.9"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-4 0v7h-4v-7a6 6 0 0 1 6-6z" />
                  <rect x="2" y="9" width="4" height="12" />
                  <circle cx="4" cy="4" r="2" />
                </svg>
              </a>
              <a
                href="#instagram"
                aria-label="Instagram Keriva"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 text-slate-500 transition-colors hover:border-blue-200 hover:bg-blue-50/60 hover:text-blue-600"
              >
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  className="h-4 w-4"
                  stroke="currentColor"
                  strokeWidth="1.9"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <rect x="2" y="2" width="20" height="20" rx="5" />
                  <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                  <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
                </svg>
              </a>
              <a
                href="#x"
                aria-label="X Keriva"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 text-slate-500 transition-colors hover:border-blue-200 hover:bg-blue-50/60 hover:text-blue-600"
              >
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  className="h-4 w-4"
                  stroke="currentColor"
                  strokeWidth="1.9"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M4 4l16 16" />
                  <path d="M20 4L4 20" />
                </svg>
              </a>
            </div>
          </div>

          {/* Kolom Link Navigasi */}
          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 lg:col-span-7">
            {footerLinks.map((group) => (
              <div key={group.title}>
                <h3 className="font-display text-sm font-bold text-slate-900">
                  {group.title}
                </h3>
                <ul className="mt-4 space-y-2.5">
                  {group.links.map((item) => (
                    <li key={item.label}>
                      <Link
                        href={item.href}
                        className="text-sm text-slate-500 transition-colors hover:text-blue-600"
                      >
                        {item.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        {/* Bottom Copyright */}
        <div className="mt-12 flex flex-col items-start justify-between gap-3 border-t border-slate-100 pt-6 text-xs text-slate-400 sm:flex-row sm:items-center">
          <p>&copy; 2026 Keriva. Seluruh hak cipta dilindungi.</p>
          <p>Menghubungkan talenta potensial &amp; industri dengan AI.</p>
        </div>
      </div>
    </footer>
  );
}
