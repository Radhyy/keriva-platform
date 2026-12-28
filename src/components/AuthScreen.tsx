"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

type AuthMode = "login" | "register";
type AuthAudience = "talent" | "company";

export function AuthScreen({
  initialMode,
  audience = "talent",
}: {
  initialMode: AuthMode;
  audience?: AuthAudience;
}) {
  const router = useRouter();
  const [mode, setMode] = useState<AuthMode>(initialMode);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const isRegister = mode === "register";
  const isCompany = audience === "company";

  const switchMode = (nextMode: AuthMode) => {
    if (nextMode === mode) return;
    setMode(nextMode);
    if (typeof window !== "undefined") {
      const targetPath = isCompany
        ? nextMode === "register"
          ? "/perusahaan/register"
          : "/perusahaan/login"
        : nextMode === "register"
          ? "/register"
          : "/login";
      window.history.pushState(null, "", targetPath);
    }
  };

  const visualSrc = isCompany
    ? isRegister
      ? "/RegisterPerusahaan.png"
      : "/LoginPerusahaan.png"
    : isRegister
      ? "/Register.png"
      : "/Hero.png";

  return (
    <div className="min-h-screen bg-white p-4 sm:p-6">
      <div className="relative mx-auto flex min-h-[calc(100vh-2rem)] max-w-7xl flex-col overflow-hidden sm:min-h-[calc(100vh-3rem)] lg:flex-row">
        {/* Panel Form (Kiri saat Login, bergeser ke Kanan saat Register) */}
        <div
          className={`relative z-10 flex w-full flex-col justify-between bg-white px-4 py-6 transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] sm:px-10 lg:w-1/2 lg:px-14 ${
            isRegister ? "lg:translate-x-full" : "lg:translate-x-0"
          }`}
        >
          {/* Top Bar: Logo Keriva */}
          <div className="flex items-center justify-between">
            <Link
              href={isCompany ? "/perusahaan" : "/"}
              className="inline-flex items-center gap-2 transition-opacity hover:opacity-80"
            >
              <Image
                src="/KerivaLogoNewblack.png"
                alt="Keriva"
                width={130}
                height={38}
                priority
                className="h-7 w-auto object-contain"
              />
            </Link>

            {/* Quick Mode Pill Switcher */}
            <div className="inline-flex rounded-full border border-slate-200 bg-slate-50/80 p-1">
              <button
                type="button"
                onClick={() => switchMode("login")}
                className={`cursor-pointer rounded-full px-3.5 py-1 text-xs font-semibold transition-all ${
                  !isRegister
                    ? "bg-blue-600 text-white shadow-sm"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                Masuk
              </button>
              <button
                type="button"
                onClick={() => switchMode("register")}
                className={`cursor-pointer rounded-full px-3.5 py-1 text-xs font-semibold transition-all ${
                  isRegister
                    ? "bg-blue-600 text-white shadow-sm"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                Daftar
              </button>
            </div>
          </div>

          {/* Form Container dengan transisi halus */}
          <div className="mx-auto my-8 w-full max-w-[400px]">
            <div
              key={mode}
              className="animate-[fadeSlide_0.45s_cubic-bezier(0.22,1,0.36,1)]"
            >
              <div className="text-center">
                {isCompany && (
                  <span className="mb-3 inline-flex items-center rounded-full border border-blue-100 bg-blue-50 px-3 py-1 text-[11px] font-semibold text-blue-600">
                    Portal Perusahaan
                  </span>
                )}
                <h1 className="font-display text-3xl font-bold tracking-tight text-slate-900 sm:text-[2.15rem]">
                  {isCompany
                    ? isRegister
                      ? "Daftarkan Perusahaan"
                      : "Masuk Portal Perusahaan"
                    : isRegister
                      ? "Buat Akun Baru"
                      : "Selamat Datang!"}
                </h1>
                <p className="mt-2.5 text-sm leading-relaxed text-slate-500">
                  {isCompany ? (
                    isRegister ? (
                      <>
                        Buat akun perusahaan untuk mulai menyusun lowongan
                        dengan AI Job Decomposer di{" "}
                        <span className="font-semibold text-slate-800">
                          Keriva
                        </span>
                        .
                      </>
                    ) : (
                      <>
                        Kelola lowongan, seleksi kandidat, dan undangan AI lebih
                        cepat bersama{" "}
                        <span className="font-semibold text-slate-800">
                          Keriva
                        </span>
                        .
                      </>
                    )
                  ) : isRegister ? (
                    <>
                      Daftar gratis untuk mulai eksplor karier dan rekrutmen AI
                      di{" "}
                      <span className="font-semibold text-slate-800">
                        Keriva
                      </span>
                      .
                    </>
                  ) : (
                    <>
                      Kelola karier dan rekrutmen berbasis AI lebih mudah
                      bersama{" "}
                      <span className="font-semibold text-slate-800">
                        Keriva
                      </span>
                      . Mulai gratis sekarang.
                    </>
                  )}
                </p>
              </div>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (isCompany) {
                    router.push(
                      isRegister
                        ? "/perusahaan/buat-lowongan"
                        : "/perusahaan/dashboard"
                    );
                  }
                }}
                className="mt-8 space-y-3.5"
              >
                {isRegister && (
                  <div>
                    <label htmlFor="auth-name" className="sr-only">
                      {isCompany ? "Nama Perusahaan" : "Nama Lengkap"}
                    </label>
                    <input
                      id="auth-name"
                      type="text"
                      autoComplete={isCompany ? "organization" : "name"}
                      placeholder={
                        isCompany ? "Nama Perusahaan (contoh: PT Maju Jaya)" : "Nama Lengkap"
                      }
                      className="w-full rounded-full border border-slate-200 bg-white px-5 py-3.5 text-sm text-slate-900 placeholder:text-slate-400 transition-colors focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 focus:outline-none"
                    />
                  </div>
                )}

                {isRegister && isCompany && (
                  <div>
                    <label htmlFor="auth-pic" className="sr-only">
                      Nama PIC / HRD
                    </label>
                    <input
                      id="auth-pic"
                      type="text"
                      autoComplete="name"
                      placeholder="Nama Lengkap PIC / HRD"
                      className="w-full rounded-full border border-slate-200 bg-white px-5 py-3.5 text-sm text-slate-900 placeholder:text-slate-400 transition-colors focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 focus:outline-none"
                    />
                  </div>
                )}

                <div>
                  <label htmlFor="auth-email" className="sr-only">
                    {isCompany
                      ? "Email Perusahaan"
                      : isRegister
                        ? "Email"
                        : "Email atau Username"}
                  </label>
                  <input
                    id="auth-email"
                    type={isRegister || isCompany ? "email" : "text"}
                    autoComplete={
                      isRegister || isCompany ? "email" : "username"
                    }
                    placeholder={
                      isCompany
                        ? "Email Perusahaan (contoh: hr@perusahaan.com)"
                        : isRegister
                          ? "Alamat Email"
                          : "Email atau Username"
                    }
                    className="w-full rounded-full border border-slate-200 bg-white px-5 py-3.5 text-sm text-slate-900 placeholder:text-slate-400 transition-colors focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 focus:outline-none"
                  />
                </div>

                <div className="relative">
                  <label htmlFor="auth-password" className="sr-only">
                    Password
                  </label>
                  <input
                    id="auth-password"
                    type={showPassword ? "text" : "password"}
                    autoComplete={
                      isRegister ? "new-password" : "current-password"
                    }
                    placeholder="Password"
                    className="w-full rounded-full border border-slate-200 bg-white py-3.5 pr-12 pl-5 text-sm text-slate-900 placeholder:text-slate-400 transition-colors focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={
                      showPassword
                        ? "Sembunyikan password"
                        : "Tampilkan password"
                    }
                    className="absolute top-1/2 right-4 -translate-y-1/2 cursor-pointer text-slate-400 transition-colors hover:text-slate-600"
                  >
                    <EyeIcon open={showPassword} />
                  </button>
                </div>

                {isRegister && (
                  <div className="relative">
                    <label htmlFor="auth-confirm-password" className="sr-only">
                      Konfirmasi Password
                    </label>
                    <input
                      id="auth-confirm-password"
                      type={showConfirmPassword ? "text" : "password"}
                      autoComplete="new-password"
                      placeholder="Konfirmasi Password"
                      className="w-full rounded-full border border-slate-200 bg-white py-3.5 pr-12 pl-5 text-sm text-slate-900 placeholder:text-slate-400 transition-colors focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirmPassword((prev) => !prev)}
                      aria-label={
                        showConfirmPassword
                          ? "Sembunyikan konfirmasi password"
                          : "Tampilkan konfirmasi password"
                      }
                      className="absolute top-1/2 right-4 -translate-y-1/2 cursor-pointer text-slate-400 transition-colors hover:text-slate-600"
                    >
                      <EyeIcon open={showConfirmPassword} />
                    </button>
                  </div>
                )}

                {!isRegister && (
                  <div className="flex justify-end">
                    <Link
                      href="#lupa-password"
                      className="text-xs font-medium text-slate-600 transition-colors hover:text-blue-600"
                    >
                      Lupa Password?
                    </Link>
                  </div>
                )}

                <button
                  type="submit"
                  className="font-display mt-2 w-full cursor-pointer rounded-full bg-blue-600 py-3.5 text-sm font-semibold text-white shadow-lg shadow-blue-600/25 transition-all hover:bg-blue-700"
                >
                  {isCompany
                    ? isRegister
                      ? "Daftar Akun Perusahaan"
                      : "Masuk ke Portal Perusahaan"
                    : isRegister
                      ? "Daftar Sekarang"
                      : "Masuk"}
                </button>
              </form>

              {/* Divider */}
              <div className="my-6 flex items-center gap-4">
                <span className="h-px flex-1 bg-slate-200" />
                <span className="text-xs text-slate-400">
                  atau lanjutkan dengan
                </span>
                <span className="h-px flex-1 bg-slate-200" />
              </div>

              {/* Social Login */}
              <div className="flex items-center justify-center gap-4">
                <SocialButton label="Google">
                  <path d="M21.35 11.1h-9.17v2.73h6.51c-.33 3.81-3.5 5.44-6.5 5.44C8.36 19.27 5 16.25 5 12c0-4.1 3.2-7.27 7.2-7.27 3.09 0 4.9 1.97 4.9 1.97L19 4.72S16.56 2 12.1 2C6.42 2 2.03 6.8 2.03 12c0 5.05 4.13 10 10.22 10 5.35 0 9.25-3.67 9.25-9.09 0-1.15-.15-1.81-.15-1.81z" />
                </SocialButton>
                <SocialButton label="Apple">
                  <path d="M16.365 1.43c0 1.14-.493 2.27-1.177 3.08-.744.9-1.99 1.57-2.987 1.57-.12 0-.23-.02-.3-.03-.01-.06-.04-.22-.04-.39 0-1.15.572-2.27 1.206-2.98.804-.94 2.142-1.64 3.248-1.68.03.13.05.28.05.43zm4.565 15.71c-.03.07-.463 1.58-1.518 3.12-.945 1.34-1.94 2.71-3.43 2.71-1.517 0-1.9-.88-3.63-.88-1.698 0-2.302.91-3.67.91-1.377 0-2.332-1.26-3.428-2.8-1.287-1.82-2.323-4.63-2.323-7.28 0-4.28 2.797-6.55 5.552-6.55 1.448 0 2.675.95 3.6.95.865 0 2.222-1.01 3.902-1.01.613 0 2.886.06 4.374 2.19-.13.09-2.383 1.37-2.383 4.19 0 3.26 2.854 4.42 2.955 4.45z" />
                </SocialButton>
                <SocialButton label="Facebook">
                  <path d="M13.5 9H16l.5-3h-3V4.5c0-.86.28-1.5 1.5-1.5H16.5V.21C16.24.17 15.32.1 14.27.1 12.06.1 10.5 1.45 10.5 4.1V6H8v3h2.5v9h3V9z" />
                </SocialButton>
              </div>
            </div>
          </div>

          {/* Bottom Switch Link */}
          <p className="text-center text-xs text-slate-500">
            {isCompany
              ? isRegister
                ? "Sudah punya akun perusahaan? "
                : "Belum punya akun perusahaan? "
              : isRegister
                ? "Sudah punya akun? "
                : "Belum punya akun? "}
            <button
              type="button"
              onClick={() => switchMode(isRegister ? "login" : "register")}
              className="cursor-pointer font-semibold text-blue-600 hover:underline"
            >
              {isRegister ? "Masuk di sini" : "Daftar sekarang"}
            </button>
          </p>
        </div>

        {/* Panel Visual (Kanan saat Login, bergeser ke Kiri saat Register) */}
        <div
          className={`hidden flex-col items-center justify-between rounded-[2rem] bg-blue-50/70 p-10 transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] lg:flex lg:w-1/2 lg:p-14 ${
            isRegister ? "lg:-translate-x-full" : "lg:translate-x-0"
          }`}
        >
          <div />

          <div
            key={`${audience}-${mode}`}
            className="flex w-full max-w-md flex-col items-center animate-[fadeSlide_0.5s_cubic-bezier(0.22,1,0.36,1)]"
          >
            <Image
              src={visualSrc}
              alt={
                isCompany
                  ? isRegister
                    ? "Ilustrasi Daftar Perusahaan Keriva"
                    : "Ilustrasi Masuk Perusahaan Keriva"
                  : isRegister
                    ? "Ilustrasi Daftar Akun Keriva"
                    : "Ilustrasi Masuk Akun Keriva"
              }
              width={520}
              height={520}
              priority
              className="h-auto max-h-[380px] w-full object-contain"
            />

            {/* Slide Dots */}
            <div className="mt-8 flex items-center gap-2" aria-hidden="true">
              <span
                className={`h-1.5 rounded-full transition-all duration-300 ${
                  isRegister ? "w-5 bg-blue-600" : "w-1.5 bg-blue-200"
                }`}
              />
              <span className="h-1.5 w-1.5 rounded-full bg-blue-200" />
              <span
                className={`h-1.5 rounded-full transition-all duration-300 ${
                  !isRegister ? "w-5 bg-blue-600" : "w-1.5 bg-blue-200"
                }`}
              />
            </div>
          </div>

          <p className="font-display max-w-xs text-center text-lg font-medium leading-snug text-slate-800">
            {isCompany ? (
              isRegister ? (
                <>
                  Bangun tim impian lebih cepat dengan AI Rekrutmen{" "}
                  <span className="font-bold text-blue-600">Keriva</span>
                </>
              ) : (
                <>
                  Kelola lowongan &amp; seleksi kandidat terbaik di{" "}
                  <span className="font-bold text-blue-600">Keriva</span>
                </>
              )
            ) : isRegister ? (
              <>
                Mulai perjalanan karier &amp; temukan peluang terbaik di{" "}
                <span className="font-bold text-blue-600">Keriva</span>
              </>
            ) : (
              <>
                Wujudkan potensi karier &amp; tim terbaik bersama{" "}
                <span className="font-bold text-blue-600">Keriva</span>
              </>
            )}
          </p>
        </div>
      </div>
    </div>
  );
}

function EyeIcon({ open }: { open: boolean }) {
  return open ? (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      className="h-4 w-4"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  ) : (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      className="h-4 w-4"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94" />
      <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19" />
      <line x1="1" y1="1" x2="23" y2="23" />
    </svg>
  );
}

function SocialButton({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={`Lanjutkan dengan ${label}`}
      className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-full bg-slate-900 text-white transition-all hover:scale-105 hover:bg-blue-600"
    >
      <svg
        viewBox="0 0 24 24"
        fill="currentColor"
        className="h-4 w-4"
        aria-hidden="true"
      >
        {children}
      </svg>
    </button>
  );
}
