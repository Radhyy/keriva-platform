"use client";

export function KerivaLoader({
  label,
  className = "",
}: {
  label?: string;
  className?: string;
}) {
  return (
    <div
      role="status"
      aria-live="polite"
      className={`flex flex-col items-center justify-center gap-4 py-12 ${className}`}
    >
      <div className="relative h-10 w-10">
        <div className="keriva-loader" />
      </div>
      {label && (
        <p className="text-xs font-medium text-slate-500 sm:text-sm">{label}</p>
      )}
    </div>
  );
}
