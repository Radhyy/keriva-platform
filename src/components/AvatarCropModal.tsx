"use client";

import { useEffect, useRef, useState } from "react";

type AvatarCropModalProps = {
  file: File;
  busy?: boolean;
  onCancel: () => void;
  onConfirm: (croppedFile: File) => void | Promise<void>;
};

const FRAME_SIZE = 240;
const OUTPUT_SIZE = 512;

export function AvatarCropModal({
  file,
  busy = false,
  onCancel,
  onConfirm,
}: AvatarCropModalProps) {
  const [imageUrl, setImageUrl] = useState<string>("");
  const [naturalSize, setNaturalSize] = useState<{
    width: number;
    height: number;
  } | null>(null);
  const [zoom, setZoom] = useState(1);
  const [rotation, setRotation] = useState(0);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [dragging, setDragging] = useState(false);
  const [rendering, setRendering] = useState(false);

  const dragStartRef = useRef<{
    pointerX: number;
    pointerY: number;
    originX: number;
    originY: number;
  } | null>(null);
  const imgRef = useRef<HTMLImageElement | null>(null);

  useEffect(() => {
    let cancelled = false;
    const reader = new FileReader();
    reader.onload = () => {
      if (!cancelled && typeof reader.result === "string") {
        setImageUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
    return () => {
      cancelled = true;
    };
  }, [file]);

  const isQuarterTurn = rotation % 180 !== 0;
  const effWidth = naturalSize
    ? isQuarterTurn
      ? naturalSize.height
      : naturalSize.width
    : 1;
  const effHeight = naturalSize
    ? isQuarterTurn
      ? naturalSize.width
      : naturalSize.height
    : 1;

  // Skala dasar agar gambar selalu menutup penuh area kotak crop 240x240
  const baseScale = naturalSize
    ? Math.max(FRAME_SIZE / effWidth, FRAME_SIZE / effHeight)
    : 1;
  const currentScale = baseScale * zoom;

  const clampOffset = (x: number, y: number, nextZoom = zoom) => {
    if (!naturalSize) return { x: 0, y: 0 };
    const scale = baseScale * nextZoom;
    const maxX = Math.max(0, (effWidth * scale - FRAME_SIZE) / 2);
    const maxY = Math.max(0, (effHeight * scale - FRAME_SIZE) / 2);
    return {
      x: Math.min(maxX, Math.max(-maxX, x)),
      y: Math.min(maxY, Math.max(-maxY, y)),
    };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (busy || rendering) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    setDragging(true);
    dragStartRef.current = {
      pointerX: e.clientX,
      pointerY: e.clientY,
      originX: offset.x,
      originY: offset.y,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragging || !dragStartRef.current) return;
    const dx = e.clientX - dragStartRef.current.pointerX;
    const dy = e.clientY - dragStartRef.current.pointerY;
    setOffset(
      clampOffset(
        dragStartRef.current.originX + dx,
        dragStartRef.current.originY + dy
      )
    );
  };

  const handlePointerUp = () => {
    setDragging(false);
    dragStartRef.current = null;
  };

  const handleZoomChange = (nextZoom: number) => {
    setZoom(nextZoom);
    setOffset((prev) => clampOffset(prev.x, prev.y, nextZoom));
  };

  const handleRotate = () => {
    setRotation((prev) => (prev + 90) % 360);
    setOffset({ x: 0, y: 0 });
  };

  const handleReset = () => {
    setZoom(1);
    setRotation(0);
    setOffset({ x: 0, y: 0 });
  };

  const handleApplyCrop = async () => {
    const img = imgRef.current;
    if (!img || !naturalSize) return;

    setRendering(true);
    try {
      const canvas = document.createElement("canvas");
      canvas.width = OUTPUT_SIZE;
      canvas.height = OUTPUT_SIZE;
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("Canvas tidak tersedia.");

      const ratio = OUTPUT_SIZE / FRAME_SIZE;
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, OUTPUT_SIZE, OUTPUT_SIZE);

      ctx.save();
      ctx.translate(
        OUTPUT_SIZE / 2 + offset.x * ratio,
        OUTPUT_SIZE / 2 + offset.y * ratio
      );
      ctx.rotate((rotation * Math.PI) / 180);
      ctx.scale(currentScale * ratio, currentScale * ratio);
      ctx.drawImage(
        img,
        -naturalSize.width / 2,
        -naturalSize.height / 2,
        naturalSize.width,
        naturalSize.height
      );
      ctx.restore();

      const blob = await new Promise<Blob | null>((resolve) =>
        canvas.toBlob(resolve, "image/jpeg", 0.92)
      );
      if (!blob) throw new Error("Gagal memproses gambar.");

      const baseName = file.name.replace(/\.[^.]+$/, "") || "avatar";
      const croppedFile = new File([blob], `${baseName}-cropped.jpg`, {
        type: "image/jpeg",
      });
      await onConfirm(croppedFile);
    } finally {
      setRendering(false);
    }
  };

  const isWorking = busy || rendering;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="crop-modal-title"
      onClick={onCancel}
      className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-sm"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-6 shadow-[0_24px_60px_rgba(15,23,42,0.28)]"
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <h3
              id="crop-modal-title"
              className="font-display text-lg font-bold text-slate-900"
            >
              Sesuaikan Foto Profil
            </h3>
            <p className="mt-0.5 text-xs text-slate-500">
              Geser foto untuk mengatur posisi, lalu atur zoom sesuai keinginan.
            </p>
          </div>
          <button
            type="button"
            disabled={isWorking}
            onClick={onCancel}
            aria-label="Tutup"
            className="cursor-pointer rounded-full p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 disabled:opacity-50"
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

        {/* Area Crop Interaktif */}
        <div className="mt-5 flex justify-center">
          <div
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            style={{ width: FRAME_SIZE, height: FRAME_SIZE }}
            className={`relative touch-none overflow-hidden rounded-2xl border-2 border-blue-500 bg-slate-900 shadow-inner select-none ${
              dragging ? "cursor-grabbing" : "cursor-grab"
            }`}
          >
            {imageUrl && (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                ref={imgRef}
                src={imageUrl}
                alt="Pratinjau crop"
                draggable={false}
                onLoad={(e) => {
                  const target = e.currentTarget;
                  setNaturalSize({
                    width: target.naturalWidth || 1,
                    height: target.naturalHeight || 1,
                  });
                  setZoom(1);
                  setRotation(0);
                  setOffset({ x: 0, y: 0 });
                }}
                style={{
                  transform: `translate(-50%, -50%) translate(${offset.x}px, ${offset.y}px) rotate(${rotation}deg) scale(${currentScale})`,
                }}
                className="pointer-events-none absolute top-1/2 left-1/2 max-w-none origin-center select-none"
              />
            )}

            {/* Grid tipis panduan tengah */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 grid grid-cols-3 grid-rows-3"
            >
              {Array.from({ length: 9 }).map((_, idx) => (
                <div key={idx} className="border border-white/15" />
              ))}
            </div>
          </div>
        </div>

        {/* Kontrol Zoom & Putar */}
        <div className="mt-5 space-y-3 rounded-2xl border border-slate-100 bg-slate-50/80 p-3.5">
          <div className="flex items-center justify-between gap-3">
            <span className="text-xs font-semibold text-slate-700">Zoom</span>
            <input
              type="range"
              min={1}
              max={3}
              step={0.05}
              value={zoom}
              disabled={isWorking}
              onChange={(e) => handleZoomChange(Number(e.target.value))}
              aria-label="Atur perbesaran foto"
              className="h-1.5 flex-1 cursor-pointer accent-blue-600"
            />
            <span className="w-10 text-right text-xs font-bold text-slate-600 tabular-nums">
              {zoom.toFixed(1)}x
            </span>
          </div>

          <div className="flex items-center justify-between gap-2">
            <button
              type="button"
              disabled={isWorking}
              onClick={handleRotate}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:border-blue-300 hover:text-blue-600 disabled:opacity-50"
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
                <path d="M21 12a9 9 0 1 1-2.64-6.36" />
                <polyline points="21 3 21 9 15 9" />
              </svg>
              <span>Putar 90°</span>
            </button>

            <button
              type="button"
              disabled={isWorking}
              onClick={handleReset}
              className="cursor-pointer rounded-xl px-3 py-1.5 text-xs font-semibold text-slate-500 transition-colors hover:bg-white hover:text-slate-800 disabled:opacity-50"
            >
              Reset Posisi
            </button>
          </div>
        </div>

        {/* Tombol Aksi */}
        <div className="mt-5 flex items-center justify-end gap-2.5">
          <button
            type="button"
            disabled={isWorking}
            onClick={onCancel}
            className="cursor-pointer rounded-full border border-slate-200 px-5 py-2 text-xs font-semibold text-slate-600 transition-colors hover:bg-slate-50 disabled:opacity-50"
          >
            Batal
          </button>
          <button
            type="button"
            disabled={isWorking || !naturalSize}
            onClick={handleApplyCrop}
            className="cursor-pointer rounded-full bg-blue-600 px-5 py-2 text-xs font-semibold text-white shadow-sm shadow-blue-600/20 transition-colors hover:bg-blue-700 disabled:opacity-60"
          >
            {isWorking ? "Mengunggah..." : "Simpan & Unggah"}
          </button>
        </div>
      </div>
    </div>
  );
}
