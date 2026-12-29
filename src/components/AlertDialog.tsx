"use client";

import { useEffect } from "react";

export type AlertVariant = "delete" | "warning" | "success";

type AlertDialogProps = {
  open: boolean;
  variant: AlertVariant;
  title: string;
  description: string;
  confirmLabel?: string;
  cancelLabel?: string;
  busy?: boolean;
  onConfirm: () => void | Promise<void>;
  onCancel?: () => void;
};

const VARIANT_CONFIG: Record<
  AlertVariant,
  {
    iconBg: string;
    iconColor: string;
    confirmBtn: string;
    defaultConfirm: string;
  }
> = {
  delete: {
    iconBg: "bg-rose-50 ring-8 ring-rose-50/60",
    iconColor: "text-rose-600",
    confirmBtn:
      "bg-rose-600 text-white shadow-sm shadow-rose-600/25 hover:bg-rose-700",
    defaultConfirm: "Hapus",
  },
  warning: {
    iconBg: "bg-amber-50 ring-8 ring-amber-50/60",
    iconColor: "text-amber-600",
    confirmBtn:
      "bg-amber-500 text-white shadow-sm shadow-amber-500/25 hover:bg-amber-600",
    defaultConfirm: "Lanjutkan",
  },
  success: {
    iconBg: "bg-emerald-50 ring-8 ring-emerald-50/60",
    iconColor: "text-emerald-600",
    confirmBtn:
      "bg-emerald-600 text-white shadow-sm shadow-emerald-600/25 hover:bg-emerald-700",
    defaultConfirm: "Oke, Mengerti",
  },
};

function VariantIcon({ variant }: { variant: AlertVariant }) {
  if (variant === "delete") {
    return (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        className="h-6 w-6"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <polyline points="3 6 5 6 21 6" />
        <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
        <line x1="10" y1="11" x2="10" y2="17" />
        <line x1="14" y1="11" x2="14" y2="17" />
      </svg>
    );
  }

  if (variant === "warning") {
    return (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        className="h-6 w-6"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <circle cx="12" cy="12" r="10" />
        <line x1="12" y1="8" x2="12" y2="12" />
        <line x1="12" y1="16" x2="12.01" y2="16" />
      </svg>
    );
  }

  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      className="h-6 w-6"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <circle cx="12" cy="12" r="10" />
      <path d="m9 12 2 2 4-4" />
    </svg>
  );
}

/**
 * Dialog alert profesional dengan 3 varian:
 * - "delete": konfirmasi hapus (Cancel + Confirm merah)
 * - "warning": peringatan aksi penting (Cancel + Confirm kuning/amber)
 * - "success": notifikasi berhasil (1 tombol penuh hijau)
 */
export function AlertDialog({
  open,
  variant,
  title,
  description,
  confirmLabel,
  cancelLabel = "Batal",
  busy = false,
  onConfirm,
  onCancel,
}: AlertDialogProps) {
  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !busy) {
        if (onCancel) onCancel();
        else if (variant === "success") void onConfirm();
      }
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [open, busy, onCancel, onConfirm, variant]);

  if (!open) return null;

  const cfg = VARIANT_CONFIG[variant];
  const handleClose = onCancel ?? (variant === "success" ? onConfirm : undefined);

  return (
    <div
      role="alertdialog"
      aria-modal="true"
      aria-labelledby="alert-dialog-title"
      aria-describedby="alert-dialog-desc"
      onClick={() => {
        if (!busy && handleClose) void handleClose();
      }}
      className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-sm"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-sm rounded-3xl border border-slate-200/80 bg-white p-6 text-center shadow-[0_24px_64px_rgba(15,23,42,0.22)] sm:p-7"
      >
        {handleClose && (
          <button
            type="button"
            disabled={busy}
            onClick={() => void handleClose()}
            aria-label="Tutup dialog"
            className="absolute right-4 top-4 flex h-7 w-7 cursor-pointer items-center justify-center rounded-full bg-slate-100 text-slate-500 transition-colors hover:bg-slate-200 hover:text-slate-800 disabled:opacity-50"
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              className="h-3.5 w-3.5"
              stroke="currentColor"
              strokeWidth="2.4"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        )}

        <div className="mx-auto mt-1 flex justify-center">
          <div
            className={`flex h-12 w-12 items-center justify-center rounded-2xl ${cfg.iconBg} ${cfg.iconColor}`}
          >
            <VariantIcon variant={variant} />
          </div>
        </div>

        <h3
          id="alert-dialog-title"
          className="mt-5 font-display text-lg font-bold text-slate-900"
        >
          {title}
        </h3>
        <p
          id="alert-dialog-desc"
          className="mt-1.5 text-sm leading-relaxed text-slate-500"
        >
          {description}
        </p>

        <div
          className={`mt-6 flex items-center gap-3 ${
            variant === "success" ? "justify-center" : ""
          }`}
        >
          {variant !== "success" && onCancel && (
            <button
              type="button"
              disabled={busy}
              onClick={onCancel}
              className="flex-1 cursor-pointer rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-xs font-semibold text-slate-700 transition-all hover:bg-slate-100 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {cancelLabel}
            </button>
          )}
          <button
            type="button"
            disabled={busy}
            onClick={() => void onConfirm()}
            className={`flex-1 cursor-pointer rounded-xl px-4 py-2.5 text-xs font-semibold transition-all active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60 ${cfg.confirmBtn}`}
          >
            {busy ? "Memproses..." : (confirmLabel ?? cfg.defaultConfirm)}
          </button>
        </div>
      </div>
    </div>
  );
}
