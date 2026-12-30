"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import { CompanySidebar } from "@/components/CompanySidebar";
import { AlertDialog } from "@/components/AlertDialog";

type InvitationStatus =
  | "Perlu Persetujuan"
  | "Terkirim"
  | "Diterima"
  | "Ditolak";

type InvitationTone = "hangat" | "formal" | "ringkas";

type InvitationItem = {
  id: string;
  applicationId: string;
  candidateName: string;
  candidateEmail: string;
  avatarUrl: string | null;
  role: string;
  location: string;
  matchScore: number;
  status: InvitationStatus;
  scheduleDate: string;
  scheduleTime: string;
  interviewMode: string;
  meetingLink: string;
  interviewerName: string;
  subject: string;
  body: string;
  sentAt: string | null;
  respondedAt: string | null;
  candidateNote: string | null;
  updatedAt: string;
};

const STATUS_FILTERS: Array<"Semua" | InvitationStatus> = [
  "Semua",
  "Perlu Persetujuan",
  "Terkirim",
  "Diterima",
  "Ditolak",
];

function getInitials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() ?? "")
    .join("");
}

export default function UndanganAiPage() {
  const [invitations, setInvitations] = useState<InvitationItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedId, setSelectedId] = useState<string>("");
  const [statusFilter, setStatusFilter] = useState<"Semua" | InvitationStatus>(
    "Semua"
  );
  const [tone, setTone] = useState<InvitationTone>("hangat");
  const [notice, setNotice] = useState<{
    type: "success" | "error";
    title: string;
    text: string;
  } | null>(null);
  const [busyAction, setBusyAction] = useState<
    "regenerate" | "save" | "send" | null
  >(null);

  const loadInvitations = useCallback(async () => {
    try {
      setLoading(true);
      const res = await fetch("/api/invitations", { cache: "no-store" });
      const data = (await res.json().catch(() => null)) as {
        invitations?: InvitationItem[];
        error?: string;
      } | null;
      if (!res.ok) {
        throw new Error(data?.error || "Gagal memuat daftar undangan AI.");
      }
      const list = data?.invitations ?? [];
      setInvitations(list);
      setSelectedId((prev) =>
        list.some((item) => item.id === prev) ? prev : (list[0]?.id ?? "")
      );
    } catch (err) {
      setNotice({
        type: "error",
        title: "Gagal Memuat Undangan",
        text:
          err instanceof Error
            ? err.message
            : "Gagal memuat daftar undangan AI.",
      });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    fetch("/api/invitations", { cache: "no-store" })
      .then(async (res) => {
        const data = (await res.json().catch(() => null)) as {
          invitations?: InvitationItem[];
          error?: string;
        } | null;
        if (!res.ok) {
          throw new Error(data?.error || "Gagal memuat daftar undangan AI.");
        }
        return data?.invitations ?? [];
      })
      .then((list) => {
        if (!active) return;
        setInvitations(list);
        setSelectedId((prev) =>
          list.some((item) => item.id === prev) ? prev : (list[0]?.id ?? "")
        );
      })
      .catch((err) => {
        if (!active) return;
        setNotice({
          type: "error",
          title: "Gagal Memuat Undangan",
          text:
            err instanceof Error
              ? err.message
              : "Gagal memuat daftar undangan AI.",
        });
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const filteredInvitations = useMemo(() => {
    return invitations.filter(
      (item) => statusFilter === "Semua" || item.status === statusFilter
    );
  }, [invitations, statusFilter]);

  const activeInvitation =
    invitations.find((item) => item.id === selectedId) ??
    filteredInvitations[0] ??
    invitations[0] ??
    null;

  const updateLocalField = (
    id: string,
    field: keyof Pick<
      InvitationItem,
      | "scheduleDate"
      | "scheduleTime"
      | "interviewMode"
      | "meetingLink"
      | "interviewerName"
      | "subject"
      | "body"
    >,
    value: string
  ) => {
    setInvitations((prev) =>
      prev.map((item) => (item.id === id ? { ...item, [field]: value } : item))
    );
  };

  const handleDraftAction = async (
    item: InvitationItem,
    action: "save" | "regenerate"
  ) => {
    try {
      setBusyAction(action);
      setNotice(null);
      const res = await fetch(`/api/invitations/${item.id}/draft`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action,
          tone,
          scheduleDate: item.scheduleDate,
          scheduleTime: item.scheduleTime,
          interviewMode: item.interviewMode,
          meetingLink: item.meetingLink,
          interviewerName: item.interviewerName,
          subject: item.subject,
          body: item.body,
        }),
      });
      const data = (await res.json().catch(() => null)) as {
        invitation?: {
          subject: string;
          body: string;
          scheduleDate: string | null;
          scheduleTime: string | null;
          interviewMode: string;
          meetingLink: string | null;
          interviewerName: string | null;
        };
        usedAi?: boolean;
        error?: string;
      } | null;

      if (!res.ok || !data?.invitation) {
        throw new Error(data?.error || "Gagal memproses draf undangan.");
      }

      setInvitations((prev) =>
        prev.map((row) =>
          row.id === item.id
            ? {
                ...row,
                subject: data.invitation!.subject,
                body: data.invitation!.body,
                scheduleDate: data.invitation!.scheduleDate ?? "",
                scheduleTime: data.invitation!.scheduleTime ?? "",
                interviewMode: data.invitation!.interviewMode,
                meetingLink: data.invitation!.meetingLink ?? "",
                interviewerName: data.invitation!.interviewerName ?? "",
              }
            : row
        )
      );

      setNotice({
        type: "success",
        title:
          action === "regenerate"
            ? "Draf AI Diperbarui"
            : "Draf Berhasil Disimpan",
        text:
          action === "regenerate"
            ? data.usedAi
              ? `Draf undangan untuk ${item.candidateName} berhasil disusun ulang oleh AI.`
              : `Draf undangan untuk ${item.candidateName} diperbarui dengan template.`
            : `Perubahan draf untuk ${item.candidateName} berhasil disimpan.`,
      });
    } catch (err) {
      setNotice({
        type: "error",
        title: "Gagal Memproses Draf",
        text:
          err instanceof Error
            ? err.message
            : "Gagal memperbarui draf undangan.",
      });
    } finally {
      setBusyAction(null);
    }
  };

  const handleApproveAndSend = async (item: InvitationItem) => {
    try {
      setBusyAction("send");
      setNotice(null);
      const res = await fetch(`/api/invitations/${item.id}/send`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          scheduleDate: item.scheduleDate,
          scheduleTime: item.scheduleTime,
          interviewMode: item.interviewMode,
          meetingLink: item.meetingLink,
          interviewerName: item.interviewerName,
          subject: item.subject,
          body: item.body,
        }),
      });
      const data = (await res.json().catch(() => null)) as {
        error?: string;
      } | null;

      if (!res.ok) {
        throw new Error(data?.error || "Gagal mengirim email undangan.");
      }

      setInvitations((prev) =>
        prev.map((row) =>
          row.id === item.id
            ? {
                ...row,
                status: "Terkirim",
                sentAt: new Date().toISOString(),
              }
            : row
        )
      );

      setNotice({
        type: "success",
        title: "Undangan Berhasil Dikirim!",
        text: `Undangan wawancara telah dikirim ke email ${item.candidateEmail} dan status pelamar diperbarui menjadi Diundang.`,
      });
    } catch (err) {
      setNotice({
        type: "error",
        title: "Gagal Mengirim Email",
        text:
          err instanceof Error
            ? err.message
            : "Gagal mengirim email undangan wawancara.",
      });
    } finally {
      setBusyAction(null);
    }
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
                Pelamar dengan status <strong>Siap Diundang</strong> otomatis
                dibuatkan draf wawancara oleh AI untuk Anda tinjau &amp; kirim.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={loadInvitations}
            disabled={loading}
            className="cursor-pointer rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 transition-colors hover:border-blue-300 hover:text-blue-600 disabled:opacity-60"
          >
            {loading ? "Memuat..." : "Muat Ulang"}
          </button>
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

        <AlertDialog
          open={Boolean(notice)}
          variant={notice?.type === "error" ? "warning" : "success"}
          title={notice?.title ?? ""}
          description={notice?.text ?? ""}
          confirmLabel="Oke, Mengerti"
          onConfirm={() => setNotice(null)}
        />

        {loading ? (
          <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
            <div className="space-y-3 lg:col-span-5">
              {[1, 2, 3].map((i) => (
                <div
                  key={i}
                  className="h-28 animate-pulse rounded-2xl border border-slate-200/80 bg-white p-4"
                />
              ))}
            </div>
            <div className="h-[460px] animate-pulse rounded-3xl border border-slate-200/80 bg-white p-6 lg:col-span-7" />
          </div>
        ) : invitations.length === 0 ? (
          <div className="mt-6 rounded-3xl border border-dashed border-slate-200 bg-white p-10 text-center">
            <p className="font-display text-lg font-bold text-slate-900">
              Belum ada kandidat di daftar Undangan AI
            </p>
            <p className="mx-auto mt-1.5 max-w-md text-xs leading-relaxed text-slate-500 sm:text-sm">
              Ubah status pelamar menjadi <strong>Siap Diundang</strong> pada
              halaman Kandidat &amp; Pelamar agar AI otomatis menyusun draf
              undangan wawancaranya di sini.
            </p>
            <Link
              href="/perusahaan/kandidat"
              className="mt-5 inline-flex items-center rounded-full bg-blue-600 px-5 py-2.5 text-xs font-semibold text-white shadow-sm shadow-blue-600/20 hover:bg-blue-700"
            >
              Buka Kandidat &amp; Pelamar →
            </Link>
          </div>
        ) : (
          <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
            {/* Kiri: Daftar Kandidat */}
            <div className="space-y-3 lg:col-span-5">
              {filteredInvitations.length === 0 ? (
                <div className="rounded-2xl border border-slate-200/80 bg-white p-6 text-center text-xs text-slate-500">
                  Tidak ada undangan dengan status <strong>{statusFilter}</strong>.
                </div>
              ) : (
                filteredInvitations.map((item) => {
                  const selected = activeInvitation?.id === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        setSelectedId(item.id);
                        setNotice(null);
                      }}
                      className={`w-full cursor-pointer rounded-2xl border p-4 text-left transition-all ${
                        selected
                          ? "border-blue-600 bg-white shadow-[0_10px_28px_rgba(37,99,235,0.08)]"
                          : "border-slate-200/80 bg-white hover:border-blue-200"
                      }`}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-center gap-3">
                          <div className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-full bg-blue-50 text-xs font-bold text-blue-700">
                            {item.avatarUrl ? (
                              // eslint-disable-next-line @next/next/no-img-element
                              <img
                                src={item.avatarUrl}
                                alt={`Foto ${item.candidateName}`}
                                className="h-full w-full object-cover"
                              />
                            ) : (
                              getInitials(item.candidateName)
                            )}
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
                        <span className="text-slate-400">
                          {item.scheduleDate || "Jadwal belum diatur"} ·{" "}
                          {item.scheduleTime || "10:00 WIB"}
                        </span>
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
                })
              )}
            </div>

            {/* Kanan: Review & Kirim Draf Email Undangan AI */}
            {activeInvitation && (
              <div className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-[0_8px_28px_rgba(15,23,42,0.03)] lg:col-span-7">
                <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-4">
                  <div className="flex items-center gap-3">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-full bg-blue-600 text-sm font-bold text-white">
                      {activeInvitation.avatarUrl ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={activeInvitation.avatarUrl}
                          alt={`Foto ${activeInvitation.candidateName}`}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        getInitials(activeInvitation.candidateName)
                      )}
                    </div>
                    <div>
                      <h2 className="font-display text-base font-bold text-slate-900">
                        {activeInvitation.candidateName}
                      </h2>
                      <p className="text-xs text-slate-500">
                        {activeInvitation.role} · {activeInvitation.location} ·{" "}
                        {activeInvitation.candidateEmail}
                      </p>
                    </div>
                  </div>

                  <Link
                    href={`/perusahaan/kandidat/${activeInvitation.applicationId}`}
                    className="rounded-full border border-slate-200 px-3.5 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:border-blue-300 hover:text-blue-600"
                  >
                    Lihat Profil &amp; CV
                  </Link>
                </div>

                {/* Detail Jadwal & Link Zoom/Meet */}
                <div className="mt-5 grid grid-cols-1 gap-3 rounded-2xl border border-slate-100 bg-slate-50/70 p-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="inv-date"
                      className="mb-1 block text-[11px] font-bold text-slate-600"
                    >
                      Tanggal Wawancara
                    </label>
                    <input
                      id="inv-date"
                      type="date"
                      value={activeInvitation.scheduleDate}
                      onChange={(e) =>
                        updateLocalField(
                          activeInvitation.id,
                          "scheduleDate",
                          e.target.value
                        )
                      }
                      className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-800 focus:border-blue-500 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="inv-time"
                      className="mb-1 block text-[11px] font-bold text-slate-600"
                    >
                      Waktu (WIB/WITA/WIT)
                    </label>
                    <input
                      id="inv-time"
                      type="text"
                      placeholder="Contoh: 10:00 – 10:45 WIB"
                      value={activeInvitation.scheduleTime}
                      onChange={(e) =>
                        updateLocalField(
                          activeInvitation.id,
                          "scheduleTime",
                          e.target.value
                        )
                      }
                      className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-800 focus:border-blue-500 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="inv-mode"
                      className="mb-1 block text-[11px] font-bold text-slate-600"
                    >
                      Format Wawancara
                    </label>
                    <select
                      id="inv-mode"
                      value={activeInvitation.interviewMode}
                      onChange={(e) =>
                        updateLocalField(
                          activeInvitation.id,
                          "interviewMode",
                          e.target.value
                        )
                      }
                      className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-800 focus:border-blue-500 focus:outline-none"
                    >
                      <option value="Online">Online (Zoom / Google Meet)</option>
                      <option value="Offline">Offline (Kantor)</option>
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="inv-interviewer"
                      className="mb-1 block text-[11px] font-bold text-slate-600"
                    >
                      Pewawancara
                    </label>
                    <input
                      id="inv-interviewer"
                      type="text"
                      placeholder="Contoh: Bima Pratama (HR / Lead)"
                      value={activeInvitation.interviewerName}
                      onChange={(e) =>
                        updateLocalField(
                          activeInvitation.id,
                          "interviewerName",
                          e.target.value
                        )
                      }
                      className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-800 focus:border-blue-500 focus:outline-none"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label
                      htmlFor="inv-link"
                      className="mb-1 block text-[11px] font-bold text-slate-600"
                    >
                      {activeInvitation.interviewMode === "Offline"
                        ? "Alamat Lokasi Kantor"
                        : "Link Meeting (Zoom / Google Meet)"}
                    </label>
                    <input
                      id="inv-link"
                      type="text"
                      placeholder={
                        activeInvitation.interviewMode === "Offline"
                          ? "Contoh: Jl. Pemuda No. 12, Surabaya"
                          : "Contoh: https://meet.google.com/abc-defg-hij"
                      }
                      value={activeInvitation.meetingLink}
                      onChange={(e) =>
                        updateLocalField(
                          activeInvitation.id,
                          "meetingLink",
                          e.target.value
                        )
                      }
                      className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-800 focus:border-blue-500 focus:outline-none"
                    />
                  </div>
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
                        updateLocalField(
                          activeInvitation.id,
                          "subject",
                          e.target.value
                        )
                      }
                      className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-500 focus:outline-none"
                    />
                  </div>

                  <div>
                    <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2">
                      <label
                        htmlFor="inv-body"
                        className="text-xs font-bold text-slate-700"
                      >
                        Draf Email Undangan (Disusun AI)
                      </label>
                      <div className="flex items-center gap-2">
                        <select
                          aria-label="Gaya bahasa AI"
                          value={tone}
                          onChange={(e) =>
                            setTone(e.target.value as InvitationTone)
                          }
                          className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-medium text-slate-600 focus:border-blue-500 focus:outline-none"
                        >
                          <option value="hangat">Gaya Hangat</option>
                          <option value="formal">Gaya Formal</option>
                          <option value="ringkas">Gaya Ringkas</option>
                        </select>
                        <button
                          type="button"
                          disabled={busyAction !== null}
                          onClick={() =>
                            handleDraftAction(activeInvitation, "regenerate")
                          }
                          className="cursor-pointer text-xs font-semibold text-blue-600 hover:underline disabled:opacity-50"
                        >
                          {busyAction === "regenerate"
                            ? "Menyusun..."
                            : "✦ Susun Ulang Draf AI"}
                        </button>
                      </div>
                    </div>
                    <textarea
                      id="inv-body"
                      rows={10}
                      value={activeInvitation.body}
                      onChange={(e) =>
                        updateLocalField(
                          activeInvitation.id,
                          "body",
                          e.target.value
                        )
                      }
                      className="w-full rounded-2xl border border-slate-200 bg-slate-50/40 p-4 text-xs leading-relaxed text-slate-800 focus:border-blue-500 focus:bg-white focus:outline-none sm:text-sm"
                    />
                  </div>
                </div>

                {activeInvitation.candidateNote && (
                  <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-xs text-slate-700">
                    <strong className="text-slate-900">
                      Catatan Kandidat:
                    </strong>{" "}
                    {activeInvitation.candidateNote}
                  </div>
                )}

                <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-5">
                  <p className="text-xs text-slate-400">
                    Status:{" "}
                    <strong className="text-slate-700">
                      {activeInvitation.status}
                    </strong>
                  </p>

                  <div className="flex flex-wrap items-center gap-2.5">
                    <button
                      type="button"
                      disabled={busyAction !== null}
                      onClick={() => handleDraftAction(activeInvitation, "save")}
                      className="cursor-pointer rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-slate-700 transition-colors hover:border-blue-300 hover:text-blue-600 disabled:opacity-50"
                    >
                      {busyAction === "save" ? "Menyimpan..." : "Simpan Draf"}
                    </button>

                    <button
                      type="button"
                      disabled={busyAction !== null}
                      onClick={() => handleApproveAndSend(activeInvitation)}
                      className="cursor-pointer rounded-xl bg-blue-600 px-6 py-2.5 text-xs font-semibold text-white shadow-sm shadow-blue-600/20 transition-colors hover:bg-blue-700 disabled:opacity-50 sm:text-sm"
                    >
                      {busyAction === "send"
                        ? "Mengirim Email..."
                        : activeInvitation.status === "Perlu Persetujuan"
                          ? "Setujui & Kirim Undangan"
                          : "Kirim Ulang Undangan"}
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
