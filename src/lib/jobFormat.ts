/** Helper terformat untuk data lowongan (dipakai API publik & halaman detail). */

/** Format angka gaji dari string digit menjadi "Rp 5.000.000". */
export function formatRupiah(value: string | null | undefined): string | null {
  if (!value) return null;
  const digits = value.replace(/[^\d]/g, "");
  if (!digits) return null;
  return `Rp ${Number(digits).toLocaleString("id-ID")}`;
}

/** Label periode gaji (huruf kecil), mis. "per bulan". */
export function salaryPeriod(payType: string | null | undefined): string {
  const type = (payType ?? "").toLowerCase();
  if (type.includes("tahun")) return "per tahun";
  if (type.includes("jam")) return "per jam";
  return "per bulan";
}

/** Label periode gaji (berkapital), mis. "Per bulan". */
export function payTypeLabel(payType: string | null | undefined): string {
  const period = salaryPeriod(payType);
  return period.charAt(0).toUpperCase() + period.slice(1);
}

/** "Rp 5.000.000 – Rp 7.000.000 per bulan" atau null bila gaji disembunyikan. */
export function formatSalary(job: {
  showPay: boolean;
  payMin: string | null;
  payMax: string | null;
  payType: string | null;
}): string | null {
  if (!job.showPay) return null;
  const min = formatRupiah(job.payMin);
  const max = formatRupiah(job.payMax);
  if (!min && !max) return null;
  const range = min && max ? `${min} – ${max}` : (min ?? max);
  return `${range} ${salaryPeriod(job.payType)}`;
}

/** Jarak waktu dalam bahasa Indonesia, mis. "2 hari yang lalu". */
export function relativeTimeId(iso: string | null | undefined): string {
  if (!iso) return "";
  const then = new Date(iso).getTime();
  if (Number.isNaN(then)) return "";
  const diff = Date.now() - then;
  const days = Math.floor(diff / 86_400_000);
  if (days <= 0) {
    const hours = Math.floor(diff / 3_600_000);
    return hours <= 0 ? "Baru saja" : `${hours} jam yang lalu`;
  }
  if (days === 1) return "1 hari yang lalu";
  if (days < 30) return `${days} hari yang lalu`;
  const months = Math.floor(days / 30);
  if (months < 12) return `${months} bulan yang lalu`;
  return `${Math.floor(months / 12)} tahun yang lalu`;
}

/** True bila lowongan dipublikasikan dalam 7 hari terakhir. */
export function isNewlyPublished(
  iso: string | null | undefined,
  days = 7
): boolean {
  if (!iso) return false;
  const then = new Date(iso).getTime();
  if (Number.isNaN(then)) return false;
  return Date.now() - then <= days * 86_400_000;
}
