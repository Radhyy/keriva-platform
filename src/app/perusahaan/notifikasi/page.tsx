"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { AlertDialog } from "@/components/AlertDialog";
import { CompanySidebar } from "@/components/CompanySidebar";

type NotificationCategory = "Pelamar" | "Undangan AI" | "AI Match" | "Sistem";

type CompanyNotification = {
  id: string;
  category: NotificationCategory;
  title: string;
  message: string;
  timeLabel: string;
  isRead: boolean;
  href: string;
  actionLabel: string;
};

const INITIAL_NOTIFICATIONS: CompanyNotification[] = [
  {
    id: "notif-1",
    category: "AI Match",
    title: "Kandidat dengan kecocokan AI tinggi terdeteksi",
    message:
      "Sistem AI Talent Matching menemukan kandidat dengan kecocokan ≥ 85% untuk lowongan aktif Anda.",
    timeLabel: "Baru saja",
    isRead: false,
    href: "/perusahaan/ai-talent-matching",
    actionLabel: "Lihat Talent Matching",
  },
  {
    id: "notif-2",
    category: "Undangan AI",
    title: "Draf undangan wawancara siap ditinjau",
    message:
      "AI telah menyusun draf email undangan wawancara untuk kandidat berstatus Siap Diundang.",
    timeLabel: "1 jam yang lalu",
    isRead: false,
    href: "/perusahaan/undangan-ai",
    actionLabel: "Buka Undangan AI",
  },
  {
    id: "notif-3",
    category: "Sistem",
    title: "Integrasi Object Storage S3 aktif",
    message:
      "Berkas sertifikat dan foto profil kandidat kini tersimpan aman di KilatStorage S3.",
    timeLabel: "Hari ini",
    isRead: false,
    href: "/perusahaan/kandidat",
    actionLabel: "Lihat Kandidat",
  },
  {
    id: "notif-4",
    category: "Pelamar",
    title: "Tips optimasi lowongan AI Job Decomposer",
    message:
      "Pastikan kisaran gaji dan kualifikasi terisi lengkap agar lowongan Anda mendapat lebih banyak pelamar relevan.",
    timeLabel: "Kemarin",
    isRead: true,
    href: "/perusahaan/lowongan-saya",
    actionLabel: "Kelola Lowongan",
  },
];

const CATEGORY_BADGE: Record<NotificationCategory, string> = {
  Pelamar: "bg-blue-50 text-blue-700 border-blue-100",
  "Undangan AI": "bg-indigo-50 text-indigo-700 border-indigo-100",
  "AI Match": "bg-emerald-50 text-emerald-700 border-emerald-100",
  Sistem: "bg-slate-100 text-slate-700 border-slate-200",
};

function CategoryIcon({ category }: { category: NotificationCategory }) {
  const cls = "h-5 w-5";
  if (category === "Pelamar") {
    return (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        className={cls}
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
        <circle cx="9" cy="7" r="4" />
        <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
        <path d="M16 3.13a4 4 0 0 1 0 7.75" />
      </svg>
    );
  }
  if (category === "Undangan AI") {
    return (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        className={cls}
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <rect x="2" y="4" width="20" height="16" rx="2" />
        <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
      </svg>
    );
  }
  if (category === "AI Match") {
    return (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        className={cls}
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M12 3l1.9 4.5L18.5 9l-4.6 1.5L12 15l-1.9-4.5L5.5 9l4.6-1.5L12 3z" />
      </svg>
    );
  }
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      className={cls}
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
      <path d="M13.73 21a2 2 0 0 1-3.46 0" />
    </svg>
  );
}

export default function PerusahaanNotifikasiPage() {
  const [notifications, setNotifications] = useState<CompanyNotification[]>(
    INITIAL_NOTIFICATIONS
  );
  const [filter, setFilter] = useState<
    "Semua" | "Belum Dibaca" | NotificationCategory
  >("Semua");
  const [search, setSearch] = useState("");
  const [alertState, setAlertState] = useState<
    | { kind: "delete-one"; item: CompanyNotification }
    | { kind: "clear-read" }
    | { kind: "success"; title: string; description: string }
    | null
  >(null);

  // Tarik pelamar asli dari /api/applications bila sudah login sebagai perusahaan.
  useEffect(() => {
    let active = true;
    async function loadApplicantNotifications() {
      try {
        const res = await fetch("/api/applications", { cache: "no-store" });
        if (!res.ok) return;
        const data = (await res.json()) as {
          applications?: Array<{
            id: string;
            name: string;
            jobTitle: string;
            matchScore: number;
            status: string;
          }>;
        };
        if (!active || !data.applications || data.applications.length === 0) {
          return;
        }
        const liveItems: CompanyNotification[] = data.applications
          .slice(0, 5)
          .map((app) => ({
            id: `app-${app.id}`,
            category: "Pelamar",
            title: `Pelamar baru: ${app.name}`,
            message: `${app.name} melamar ke posisi ${app.jobTitle} dengan skor kecocokan AI ${app.matchScore}% (Status: ${app.status}).`,
            timeLabel: "Pelamar Terbaru",
            isRead: app.status !== "Baru Masuk",
            href: `/perusahaan/kandidat/${app.id}`,
            actionLabel: "Lihat Profil Pelamar",
          }));

        setNotifications((prev) => {
          const nonApp = prev.filter((item) => !item.id.startsWith("app-"));
          return [...liveItems, ...nonApp];
        });
      } catch {
        // Abaikan jika gagal memuat pelamar; tetap tampilkan notifikasi default.
      }
    }
    loadApplicantNotifications();
    return () => {
      active = false;
    };
  }, []);

  const unreadCount = notifications.filter((n) => !n.isRead).length;
  const applicantCount = notifications.filter(
    (n) => n.category === "Pelamar"
  ).length;
  const aiCount = notifications.filter(
    (n) => n.category === "AI Match" || n.category === "Undangan AI"
  ).length;

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return notifications.filter((item) => {
      const matchTab =
        filter === "Semua"
          ? true
          : filter === "Belum Dibaca"
            ? !item.isRead
            : item.category === filter;
      const matchSearch =
        !q ||
        item.title.toLowerCase().includes(q) ||
        item.message.toLowerCase().includes(q);
      return matchTab && matchSearch;
    });
  }, [notifications, filter, search]);

  const toggleRead = (id: string) => {
    setNotifications((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, isRead: !item.isRead } : item
      )
    );
  };

  const markAllRead = () => {
    if (unreadCount === 0) return;
    setNotifications((prev) => prev.map((item) => ({ ...item, isRead: true })));
    setAlertState({
      kind: "success",
      title: "Semua Ditandai Dibaca",
      description: "Seluruh notifikasi telah ditandai sebagai sudah dibaca.",
    });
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
                Notifikasi
              </h1>
              <p className="mt-0.5 text-xs text-slate-500 sm:text-sm">
                Pantau pelamar baru, kecocokan AI, dan pembaruan aktivitas
                rekrutmen secara real-time.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={markAllRead}
              disabled={unreadCount === 0}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 transition-all hover:border-blue-300 hover:text-blue-600 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                className="h-3.5 w-3.5"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M20 6 9 17l-5-5" />
              </svg>
              <span>Tandai Semua Dibaca</span>
            </button>

            <button
              type="button"
              onClick={() => setAlertState({ kind: "clear-read" })}
              disabled={!notifications.some((n) => n.isRead)}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-rose-200 bg-rose-50 px-4 py-2 text-xs font-semibold text-rose-600 transition-all hover:bg-rose-600 hover:text-white disabled:cursor-not-allowed disabled:opacity-50"
            >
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
                <polyline points="3 6 5 6 21 6" />
                <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
              </svg>
              <span>Hapus Sudah Dibaca</span>
            </button>
          </div>
        </header>

        {/* Summary Strip */}
        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {[
            {
              title: "Total Notifikasi",
              value: `${notifications.length}`,
              sub: "Semua aktivitas",
              dotColor: "bg-indigo-400",
              heights: [3, 2, 4, 2, 3, 4, 3, 5, 3],
            },
            {
              title: "Belum Dibaca",
              value: `${unreadCount}`,
              sub: "Perlu perhatian",
              dotColor: "bg-blue-500",
              heights: [2, 4, 3, 5, 2, 3, 4, 3, 5],
            },
            {
              title: "Pelamar Baru",
              value: `${applicantCount}`,
              sub: "Lamaran masuk",
              dotColor: "bg-emerald-400",
              heights: [2, 3, 5, 3, 2, 4, 3, 4, 2],
            },
            {
              title: "Rekomendasi & AI",
              value: `${aiCount}`,
              sub: "Talent Match & Undangan",
              dotColor: "bg-amber-400",
              heights: [3, 2, 4, 3, 5, 3, 4, 2, 4],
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

        {/* Filter Tabs & Search */}
        <div className="mt-6 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div className="flex flex-wrap items-center gap-2">
            {(
              [
                "Semua",
                "Belum Dibaca",
                "Pelamar",
                "AI Match",
                "Undangan AI",
                "Sistem",
              ] as const
            ).map((tab) => {
              const active = filter === tab;
              return (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setFilter(tab)}
                  className={`cursor-pointer rounded-full border px-4 py-1.5 text-xs font-semibold transition-all ${
                    active
                      ? "border-slate-900 bg-slate-900 text-white"
                      : "border-slate-200 bg-white text-slate-600 hover:border-blue-300 hover:text-blue-600"
                  }`}
                >
                  {tab}
                </button>
              );
            })}
          </div>

          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari notifikasi..."
            className="w-full rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none sm:w-64"
          />
        </div>

        {/* List Notifikasi */}
        <div className="mt-6 space-y-3">
          {filtered.length === 0 ? (
            <div className="rounded-3xl border border-slate-200/80 bg-white p-10 text-center">
              <p className="font-display text-base font-bold text-slate-900">
                Tidak ada notifikasi
              </p>
              <p className="mt-1 text-xs text-slate-500 sm:text-sm">
                Semua notifikasi pada kategori ini sudah bersih atau belum ada
                pembaruan baru.
              </p>
            </div>
          ) : (
            filtered.map((item) => (
              <article
                key={item.id}
                className={`flex flex-col justify-between gap-4 rounded-2xl border p-5 transition-all sm:flex-row sm:items-center ${
                  item.isRead
                    ? "border-slate-200/80 bg-white"
                    : "border-blue-200 bg-blue-50/35 shadow-[0_6px_24px_rgba(37,99,235,0.06)]"
                }`}
              >
                <div className="flex items-start gap-4">
                  <div
                    className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border ${
                      item.isRead
                        ? "border-slate-200 bg-slate-50 text-slate-500"
                        : "border-blue-200 bg-blue-100/70 text-blue-600"
                    }`}
                  >
                    <CategoryIcon category={item.category} />
                  </div>

                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      {!item.isRead && (
                        <span
                          aria-label="Belum dibaca"
                          className="h-2 w-2 rounded-full bg-blue-600"
                        />
                      )}
                      <span
                        className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${CATEGORY_BADGE[item.category]}`}
                      >
                        {item.category}
                      </span>
                      <span className="text-[11px] font-medium text-slate-400">
                        {item.timeLabel}
                      </span>
                    </div>

                    <h2 className="mt-1.5 font-display text-base font-bold text-slate-900">
                      {item.title}
                    </h2>
                    <p className="mt-0.5 text-xs leading-relaxed text-slate-600 sm:text-sm">
                      {item.message}
                    </p>
                  </div>
                </div>

                <div className="flex shrink-0 flex-wrap items-center gap-2">
                  <Link
                    href={item.href}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-blue-200 bg-blue-50 px-3.5 py-2 text-xs font-semibold text-blue-700 transition-all hover:border-blue-600 hover:bg-blue-600 hover:text-white active:scale-95"
                  >
                    <span>{item.actionLabel}</span>
                    <span aria-hidden="true">→</span>
                  </Link>

                  <button
                    type="button"
                    onClick={() => toggleRead(item.id)}
                    title={
                      item.isRead
                        ? "Tandai belum dibaca"
                        : "Tandai sudah dibaca"
                    }
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-600 transition-all hover:border-slate-300 hover:bg-slate-50 active:scale-95"
                  >
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      className="h-3.5 w-3.5"
                      stroke="currentColor"
                      strokeWidth="2.2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                    >
                      <path d="M20 6 9 17l-5-5" />
                    </svg>
                    <span>{item.isRead ? "Belum Dibaca" : "Dibaca"}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setAlertState({ kind: "delete-one", item })}
                    aria-label={`Hapus notifikasi ${item.title}`}
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-600 transition-all hover:border-rose-600 hover:bg-rose-600 hover:text-white active:scale-95"
                  >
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
                      <polyline points="3 6 5 6 21 6" />
                      <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                    </svg>
                    <span>Hapus</span>
                  </button>
                </div>
              </article>
            ))
          )}
        </div>
      </div>

      <AlertDialog
        open={alertState !== null}
        variant={alertState?.kind === "success" ? "success" : "delete"}
        title={
          alertState?.kind === "delete-one"
            ? "Hapus Notifikasi?"
            : alertState?.kind === "clear-read"
              ? "Hapus Notifikasi yang Sudah Dibaca?"
              : (alertState?.title ?? "")
        }
        description={
          alertState?.kind === "delete-one"
            ? `Notifikasi "${alertState.item.title}" akan dihapus dari daftar.`
            : alertState?.kind === "clear-read"
              ? "Seluruh notifikasi yang sudah dibaca akan dihapus dari tampilan."
              : (alertState?.description ?? "")
        }
        confirmLabel={
          alertState?.kind === "success" ? "Oke, Mengerti" : "Ya, Hapus"
        }
        onCancel={
          alertState?.kind === "success"
            ? undefined
            : () => setAlertState(null)
        }
        onConfirm={() => {
          if (!alertState) return;
          if (alertState.kind === "delete-one") {
            setNotifications((prev) =>
              prev.filter((n) => n.id !== alertState.item.id)
            );
          } else if (alertState.kind === "clear-read") {
            setNotifications((prev) => prev.filter((n) => !n.isRead));
          }
          setAlertState(null);
        }}
      />
    </div>
  );
}
