"use client";

import { useRef, useState } from "react";
import { AlertDialog } from "@/components/AlertDialog";
import { AvatarCropModal } from "@/components/AvatarCropModal";

export type ProfileField = {
  name: string;
  label: string;
  placeholder?: string;
  type?: "text" | "textarea";
  required?: boolean;
};

type ProfileItemModalProps = {
  title: string;
  description?: string;
  fields: ProfileField[];
  initialValues?: Record<string, string>;
  submitLabel?: string;
  /** Kembalikan pesan error, atau null jika berhasil. */
  onSubmit: (
    values: Record<string, string>,
    extra: { file: File | null; removeFile: boolean }
  ) => Promise<string | null>;
  onDelete?: () => Promise<string | null>;
  onClose: () => void;
  /** Aktifkan kolom upload foto profil (disimpan ke S3 folder profile/). */
  avatar?: {
    currentUrl: string;
    initials: string;
    onUploaded: () => void | Promise<void>;
  };
  /** Aktifkan kolom unggah berkas opsional (mis. sertifikat PDF/gambar). */
  attachment?: {
    label: string;
    hint: string;
    accept: string;
    maxMb: number;
    currentName?: string;
    currentUrl?: string;
  };
};

/** Jendela melayang generik untuk tambah/ubah item profil. */
export function ProfileItemModal({
  title,
  description,
  fields,
  initialValues,
  submitLabel = "Simpan",
  onSubmit,
  onDelete,
  onClose,
  avatar,
  attachment,
}: ProfileItemModalProps) {
  const attachInputRef = useRef<HTMLInputElement>(null);
  const [attachFile, setAttachFile] = useState<File | null>(null);
  const [removeAttach, setRemoveAttach] = useState(false);
  const [attachError, setAttachError] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const [avatarPreview, setAvatarPreview] = useState<string>(
    avatar?.currentUrl ?? ""
  );
  const [avatarBusy, setAvatarBusy] = useState(false);
  const [avatarError, setAvatarError] = useState<string | null>(null);
  const [cropCandidateFile, setCropCandidateFile] = useState<File | null>(null);

  const handleAvatarChange = (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file || !avatar) return;

    if (file.size > 5 * 1024 * 1024) {
      setAvatarError("Ukuran foto maksimal 5 MB.");
      return;
    }

    setAvatarError(null);
    setCropCandidateFile(file);
  };

  const handleUploadCroppedAvatar = async (croppedFile: File) => {
    if (!avatar) return;
    setAvatarError(null);
    setAvatarBusy(true);
    try {
      const formData = new FormData();
      formData.append("file", croppedFile);
      const res = await fetch("/api/profile/avatar", {
        method: "POST",
        body: formData,
      });
      const data = (await res.json().catch(() => ({}))) as {
        avatarUrl?: string;
        error?: string;
      };
      if (!res.ok || !data.avatarUrl) {
        throw new Error(data.error || "Gagal mengunggah foto.");
      }
      setAvatarPreview(data.avatarUrl);
      setCropCandidateFile(null);
      await avatar.onUploaded();
    } catch (err) {
      setAvatarError(
        err instanceof Error ? err.message : "Gagal mengunggah foto."
      );
      setCropCandidateFile(null);
    } finally {
      setAvatarBusy(false);
    }
  };

  const [values, setValues] = useState<Record<string, string>>(() => {
    const initial: Record<string, string> = {};
    for (const field of fields) {
      initial[field.name] = initialValues?.[field.name] ?? "";
    }
    return initial;
  });
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setBusy(true);
    setError(null);
    const message = await onSubmit(values, {
      file: attachFile,
      removeFile: removeAttach && !attachFile,
    });
    setBusy(false);
    if (message) {
      setError(message);
      return;
    }
    onClose();
  };

  const handleDelete = async () => {
    if (!onDelete) return;
    setBusy(true);
    setError(null);
    const message = await onDelete();
    setBusy(false);
    if (message) {
      setError(message);
      return;
    }
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="item-modal-title"
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-4 backdrop-blur-sm"
    >
      <div
        onClick={(event) => event.stopPropagation()}
        className="w-full max-w-lg rounded-3xl border border-slate-200 bg-white p-6 shadow-[0_24px_60px_rgba(15,23,42,0.22)] sm:p-7"
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <h3
              id="item-modal-title"
              className="font-display text-lg font-bold text-slate-900"
            >
              {title}
            </h3>
            {description && (
              <p className="mt-0.5 text-xs text-slate-500">{description}</p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup jendela"
            className="cursor-pointer rounded-full p-1.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700"
          >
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
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          {avatar && (
            <div className="flex items-center gap-4 rounded-2xl border border-slate-200 bg-slate-50/70 p-3.5">
              <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-2xl border-2 border-white bg-blue-50 text-lg font-bold text-blue-600 shadow-sm">
                {avatarPreview ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={avatarPreview}
                    alt="Foto profil"
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <span className="font-display">{avatar.initials}</span>
                )}
              </div>
              <div className="min-w-0">
                <p className="text-xs font-semibold text-slate-700">Foto Profil</p>
                <p className="mt-0.5 text-[11px] text-slate-500">
                  JPG, PNG, atau WebP. Maksimal 5 MB.
                </p>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/gif"
                  onChange={handleAvatarChange}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={avatarBusy}
                  className="mt-2 cursor-pointer rounded-full border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:border-blue-300 hover:text-blue-600 disabled:opacity-60"
                >
                  {avatarBusy
                    ? "Mengunggah..."
                    : avatarPreview
                      ? "Ganti Foto"
                      : "Unggah Foto"}
                </button>
                {avatarError && (
                  <p className="mt-1.5 text-[11px] font-medium text-red-600">
                    {avatarError}
                  </p>
                )}
              </div>
            </div>
          )}

          {fields.map((field) => (
            <div key={field.name}>
              <label
                htmlFor={`item-field-${field.name}`}
                className="mb-1.5 block text-xs font-semibold text-slate-700"
              >
                {field.label}
              </label>
              {field.type === "textarea" ? (
                <textarea
                  id={`item-field-${field.name}`}
                  rows={3}
                  value={values[field.name] ?? ""}
                  onChange={(event) =>
                    setValues((prev) => ({
                      ...prev,
                      [field.name]: event.target.value,
                    }))
                  }
                  placeholder={field.placeholder}
                  required={field.required}
                  className="w-full resize-none rounded-xl border border-slate-200 p-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none"
                />
              ) : (
                <input
                  id={`item-field-${field.name}`}
                  type="text"
                  value={values[field.name] ?? ""}
                  onChange={(event) =>
                    setValues((prev) => ({
                      ...prev,
                      [field.name]: event.target.value,
                    }))
                  }
                  placeholder={field.placeholder}
                  required={field.required}
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none"
                />
              )}
            </div>
          ))}

          {attachment && (
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                {attachment.label}{" "}
                <span className="font-normal text-slate-400">(opsional)</span>
              </label>
              <input
                ref={attachInputRef}
                type="file"
                accept={attachment.accept}
                className="hidden"
                onChange={(event) => {
                  const picked = event.target.files?.[0] ?? null;
                  event.target.value = "";
                  if (!picked) return;
                  if (picked.size > attachment.maxMb * 1024 * 1024) {
                    setAttachError(`Ukuran berkas maksimal ${attachment.maxMb} MB.`);
                    return;
                  }
                  setAttachError(null);
                  setAttachFile(picked);
                  setRemoveAttach(false);
                }}
              />
              <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-dashed border-slate-300 bg-slate-50/70 px-4 py-3">
                <div className="min-w-0 flex-1">
                  <p className="truncate text-xs font-semibold text-slate-700">
                    {attachFile
                      ? attachFile.name
                      : attachment.currentName && !removeAttach
                        ? attachment.currentName
                        : "Belum ada berkas dipilih"}
                  </p>
                  <p className="mt-0.5 text-[11px] text-slate-500">
                    {attachment.hint}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => attachInputRef.current?.click()}
                  className="cursor-pointer rounded-full border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:border-blue-300 hover:text-blue-600"
                >
                  {attachFile || (attachment.currentName && !removeAttach)
                    ? "Ganti Berkas"
                    : "Pilih Berkas"}
                </button>
                {(attachFile || (attachment.currentName && !removeAttach)) && (
                  <button
                    type="button"
                    onClick={() => {
                      setAttachFile(null);
                      setRemoveAttach(true);
                    }}
                    className="cursor-pointer text-xs font-semibold text-red-500 hover:text-red-700"
                  >
                    Hapus
                  </button>
                )}
              </div>
              {attachError && (
                <p className="mt-1.5 text-[11px] font-medium text-red-600">
                  {attachError}
                </p>
              )}
            </div>
          )}

          {error && (
            <p className="rounded-xl bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-600">
              {error}
            </p>
          )}

          <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
            {onDelete ? (
              <button
                type="button"
                onClick={() => setConfirmDeleteOpen(true)}
                disabled={busy}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-rose-200 bg-rose-50 px-4 py-2 text-xs font-semibold text-rose-600 transition-all hover:bg-rose-600 hover:text-white disabled:opacity-60"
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
            ) : (
              <span />
            )}

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="cursor-pointer rounded-full border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50"
              >
                Batal
              </button>
              <button
                type="submit"
                disabled={busy}
                className="cursor-pointer rounded-full bg-blue-600 px-5 py-2 text-xs font-semibold text-white shadow-sm shadow-blue-600/20 hover:bg-blue-700 disabled:opacity-60"
              >
                {busy ? "Menyimpan..." : submitLabel}
              </button>
            </div>
          </div>
        </form>
      </div>

      <AlertDialog
        open={confirmDeleteOpen}
        variant="delete"
        title="Hapus Data?"
        description="Data yang dihapus tidak dapat dikembalikan."
        confirmLabel="Ya, Hapus"
        busy={busy}
        onCancel={() => setConfirmDeleteOpen(false)}
        onConfirm={async () => {
          setConfirmDeleteOpen(false);
          await handleDelete();
        }}
      />

      {cropCandidateFile && (
        <AvatarCropModal
          file={cropCandidateFile}
          busy={avatarBusy}
          onCancel={() => {
            if (!avatarBusy) setCropCandidateFile(null);
          }}
          onConfirm={handleUploadCroppedAvatar}
        />
      )}
    </div>
  );
}
