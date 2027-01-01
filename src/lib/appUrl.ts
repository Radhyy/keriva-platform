/**
 * Basis URL website Keriva untuk menyusun tautan absolut di email.
 * Prioritas: APP_URL -> NEXT_PUBLIC_APP_URL -> VERCEL_URL -> localhost.
 */
export function getAppUrl() {
  const raw =
    process.env.APP_URL ||
    process.env.NEXT_PUBLIC_APP_URL ||
    (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : "") ||
    "http://localhost:3000";

  return raw.replace(/\/+$/, "");
}

/** Mengubah path relatif menjadi URL absolut ke halaman website Keriva. */
export function toAbsoluteUrl(path: string) {
  const normalized = path.startsWith("/") ? path : `/${path}`;
  return `${getAppUrl()}${normalized}`;
}
