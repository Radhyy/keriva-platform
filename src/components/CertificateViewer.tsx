"use client";

import { useEffect } from "react";

export type CertificateViewerData = {
  title: string;
  issuer: string;
  year: string;
  credentialUrl: string;
  fileUrl: string;
  fileName: string;
  fileType: string;
};

export function isImageType(type: string) {
  return type.startsWith("image/");
}

export function isPdfType(type: string) {
  return type === "application/pdf";
}

/** Jendela lebar untuk melihat berkas sertifikat (gambar / PDF). */
export function CertificateViewer({
  cert,
  onClose,
}: {
  cert: CertificateViewerData;
  onClose: () => void;
}) {
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Sertifikat ${cert.title}`}
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-sm"
    >
      <div
        onClick={(event) => event.stopPropagation()}
        className="flex max-h-[92vh] w-full max-w-5xl flex-col overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-[0_24px_60px_rgba(15,23,42,0.3)]"
      >
        <div className="flex items-start justify-between gap-4 border-b border-slate-100 px-6 py-4">
          <div className="min-w-0">
            <h3 className="truncate font-display text-lg font-bold text-slate-900">
              {cert.title}
            </h3>
            <p className="mt-0.5 text-xs text-slate-500">
              {[cert.issuer, cert.year && `Diterbitkan ${cert.year}`]
                .filter(Boolean)
                .join(" · ")}
            </p>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            {cert.credentialUrl && (
              <a
                href={cert.credentialUrl}
                target="_blank"
                rel="noreferrer"
                className="rounded-full border border-slate-200 px-3.5 py-1.5 text-xs font-semibold text-slate-700 hover:border-blue-300 hover:text-blue-600"
              >
                Lihat kredensial
              </a>
            )}
            <a
              href={cert.fileUrl}
              target="_blank"
              rel="noreferrer"
              className="rounded-full bg-blue-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-blue-700"
            >
              Buka / Unduh
            </a>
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
        </div>

        <div className="flex min-h-[50vh] flex-1 items-center justify-center overflow-auto bg-slate-100/70 p-4">
          {isImageType(cert.fileType) ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={cert.fileUrl}
              alt={`Sertifikat ${cert.title}`}
              className="max-h-[75vh] w-auto max-w-full rounded-xl bg-white object-contain shadow-sm"
            />
          ) : isPdfType(cert.fileType) ? (
            <iframe
              src={cert.fileUrl}
              title={`Sertifikat ${cert.title}`}
              className="h-[75vh] w-full rounded-xl bg-white"
            />
          ) : (
            <div className="text-center">
              <p className="text-sm font-semibold text-slate-700">
                {cert.fileName || "Berkas sertifikat"}
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Pratinjau tidak tersedia untuk format ini. Gunakan tombol Buka /
                Unduh.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
