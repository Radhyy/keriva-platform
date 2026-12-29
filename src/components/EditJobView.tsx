"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { CompanySidebar } from "@/components/CompanySidebar";

type EditableRole = {
  key: string;
  title: string;
  summary: string;
  responsibilitiesText: string;
  qualificationsText: string;
};

type ApiJobRole = {
  id: string;
  title: string;
  summary: string;
  responsibilities: string[];
  qualifications: string[];
};

type ApiJob = {
  id: string;
  title: string;
  location: string;
  status: "DRAFT" | "PUBLISHED" | "CLOSED";
  idealPrompt: string | null;
  workplaceOption: string;
  workType: string;
  payType: string;
  currency: string;
  payMin: string;
  payMax: string;
  showPay: boolean;
  advertisePrivately: boolean;
  adTier: string;
  roles: ApiJobRole[];
};

function linesToArray(text: string): string[] {
  return text
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);
}

export default function EditJobView({ jobId }: { jobId: string }) {
  const router = useRouter();

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const [title, setTitle] = useState("");
  const [location, setLocation] = useState("");
  const [status, setStatus] = useState<"DRAFT" | "PUBLISHED" | "CLOSED">("PUBLISHED");
  const [workplaceOption, setWorkplaceOption] = useState("On-site");
  const [workType, setWorkType] = useState("Full-time");
  const [payType, setPayType] = useState("Per bulan");
  const [currency, setCurrency] = useState("IDR");
  const [payMin, setPayMin] = useState("");
  const [payMax, setPayMax] = useState("");
  const [showPay, setShowPay] = useState(true);
  const [advertisePrivately, setAdvertisePrivately] = useState(false);
  const [adTier, setAdTier] = useState("standar");
  const [idealPrompt, setIdealPrompt] = useState("");
  const [roles, setRoles] = useState<EditableRole[]>([]);

  useEffect(() => {
    let active = true;
    async function loadJob() {
      try {
        setLoading(true);
        setError(null);
        const res = await fetch(`/api/jobs/${jobId}`, { cache: "no-store" });
        const data = (await res.json()) as { job?: ApiJob; error?: string };
        if (!res.ok || !data.job) {
          throw new Error(data.error || "Gagal memuat detail lowongan.");
        }
        if (!active) return;

        const job = data.job;
        setTitle(job.title);
        setLocation(job.location);
        setStatus(job.status);
        setWorkplaceOption(job.workplaceOption || "On-site");
        setWorkType(job.workType || "Full-time");
        setPayType(job.payType || "Per bulan");
        setCurrency(job.currency || "IDR");
        setPayMin(job.payMin || "");
        setPayMax(job.payMax || "");
        setShowPay(job.showPay);
        setAdvertisePrivately(job.advertisePrivately);
        setAdTier(job.adTier || "standar");
        setIdealPrompt(job.idealPrompt || "");
        setRoles(
          (job.roles || []).map((role, index) => ({
            key: role.id || `role-${index}`,
            title: role.title,
            summary: role.summary || "",
            responsibilitiesText: (role.responsibilities || []).join("\n"),
            qualificationsText: (role.qualifications || []).join("\n"),
          }))
        );
      } catch (err) {
        if (!active) return;
        setError(
          err instanceof Error ? err.message : "Gagal memuat detail lowongan."
        );
      } finally {
        if (active) setLoading(false);
      }
    }
    loadJob();
    return () => {
      active = false;
    };
  }, [jobId]);

  const addRole = () => {
    setRoles((prev) => [
      ...prev,
      {
        key: `new-${Date.now()}`,
        title: "",
        summary: "",
        responsibilitiesText: "",
        qualificationsText: "",
      },
    ]);
  };

  const updateRole = (
    key: string,
    field: keyof Omit<EditableRole, "key">,
    value: string
  ) => {
    setRoles((prev) =>
      prev.map((role) => (role.key === key ? { ...role, [field]: value } : role))
    );
  };

  const removeRole = (key: string) => {
    setRoles((prev) => prev.filter((role) => role.key !== key));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    if (!title.trim()) {
      setError("Judul lowongan wajib diisi.");
      return;
    }
    if (!location.trim()) {
      setError("Lokasi lowongan wajib diisi.");
      return;
    }

    try {
      setSaving(true);
      const res = await fetch(`/api/jobs/${jobId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: title.trim(),
          location: location.trim(),
          status,
          workplaceOption,
          workType,
          payType,
          currency,
          payMin: payMin.trim(),
          payMax: payMax.trim(),
          showPay,
          advertisePrivately,
          adTier,
          idealPrompt: idealPrompt.trim(),
          roles: roles
            .filter((role) => role.title.trim().length > 0)
            .map((role) => ({
              title: role.title.trim(),
              summary: role.summary.trim(),
              responsibilities: linesToArray(role.responsibilitiesText),
              qualifications: linesToArray(role.qualificationsText),
            })),
        }),
      });

      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        throw new Error(data.error || "Gagal menyimpan perubahan lowongan.");
      }

      setSuccess("Perubahan lowongan berhasil disimpan.");
      router.push("/perusahaan/lowongan-saya");
      router.refresh();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Gagal menyimpan perubahan lowongan."
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50/70 flex">
      <CompanySidebar />

      <main className="flex-1 min-w-0 px-6 py-8 lg:px-10">
        <div className="mx-auto max-w-4xl">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
            <div>
              <Link
                href="/perusahaan/lowongan-saya"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 transition-colors hover:text-blue-600"
              >
                <span aria-hidden="true">←</span> Kembali ke Lowongan Saya
              </Link>
              <h1 className="mt-2 font-display text-2xl font-bold tracking-tight text-slate-900">
                Edit Lowongan
              </h1>
              <p className="mt-1 text-sm text-slate-500">
                Perbarui informasi posisi, kompensasi, status publikasi, dan detail role.
              </p>
            </div>
          </div>

          {loading ? (
            <div className="rounded-3xl border border-slate-200 bg-white p-8 shadow-sm">
              <div className="animate-pulse space-y-4">
                <div className="h-5 w-48 rounded bg-slate-200" />
                <div className="h-11 w-full rounded-xl bg-slate-100" />
                <div className="h-11 w-full rounded-xl bg-slate-100" />
                <div className="h-32 w-full rounded-xl bg-slate-100" />
              </div>
            </div>
          ) : error && !title ? (
            <div className="rounded-3xl border border-red-200 bg-white p-8 text-center shadow-sm">
              <p className="text-sm font-semibold text-red-600">{error}</p>
              <Link
                href="/perusahaan/lowongan-saya"
                className="mt-4 inline-flex items-center rounded-xl bg-blue-600 px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-blue-700"
              >
                Kembali ke Lowongan Saya
              </Link>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-6">
              {error && (
                <div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
                  {error}
                </div>
              )}
              {success && (
                <div className="rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-700">
                  {success}
                </div>
              )}

              {/* Informasi Utama */}
              <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm space-y-5">
                <h2 className="font-display text-base font-bold text-slate-900">
                  Informasi Utama
                </h2>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                      Judul Lowongan
                    </label>
                    <input
                      type="text"
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      placeholder="Contoh: Frontend Developer"
                      className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none transition-colors focus:border-blue-500"
                      required
                    />
                  </div>

                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                      Lokasi
                    </label>
                    <input
                      type="text"
                      value={location}
                      onChange={(e) => setLocation(e.target.value)}
                      placeholder="Contoh: Jakarta Selatan (Hybrid)"
                      className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none transition-colors focus:border-blue-500"
                      required
                    />
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-3">
                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                      Status Lowongan
                    </label>
                    <select
                      value={status}
                      onChange={(e) =>
                        setStatus(e.target.value as "DRAFT" | "PUBLISHED" | "CLOSED")
                      }
                      className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none transition-colors focus:border-blue-500"
                    >
                      <option value="PUBLISHED">Aktif (Dipublikasikan)</option>
                      <option value="DRAFT">Draf</option>
                      <option value="CLOSED">Ditutup</option>
                    </select>
                  </div>

                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                      Sistem Kerja
                    </label>
                    <select
                      value={workplaceOption}
                      onChange={(e) => setWorkplaceOption(e.target.value)}
                      className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none transition-colors focus:border-blue-500"
                    >
                      <option value="On-site">On-site</option>
                      <option value="Hybrid">Hybrid</option>
                      <option value="Remote">Remote</option>
                    </select>
                  </div>

                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                      Tipe Pekerjaan
                    </label>
                    <select
                      value={workType}
                      onChange={(e) => setWorkType(e.target.value)}
                      className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none transition-colors focus:border-blue-500"
                    >
                      <option value="Full-time">Full-time</option>
                      <option value="Part-time">Part-time</option>
                      <option value="Kontrak">Kontrak</option>
                      <option value="Magang">Magang</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                    Catatan / Ringkasan Kebutuhan (Opsional)
                  </label>
                  <textarea
                    rows={3}
                    value={idealPrompt}
                    onChange={(e) => setIdealPrompt(e.target.value)}
                    placeholder="Jelaskan konteks proyek atau kriteria kandidat ideal..."
                    className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none transition-colors focus:border-blue-500"
                  />
                </div>
              </section>

              {/* Kompensasi & Pengaturan Iklan */}
              <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm space-y-5">
                <h2 className="font-display text-base font-bold text-slate-900">
                  Kompensasi & Visibilitas
                </h2>

                <div className="grid gap-4 sm:grid-cols-4">
                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                      Periode Gaji
                    </label>
                    <select
                      value={payType}
                      onChange={(e) => setPayType(e.target.value)}
                      className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none transition-colors focus:border-blue-500"
                    >
                      <option value="Per bulan">Per bulan</option>
                      <option value="Per tahun">Per tahun</option>
                      <option value="Per jam">Per jam</option>
                    </select>
                  </div>

                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                      Mata Uang
                    </label>
                    <select
                      value={currency}
                      onChange={(e) => setCurrency(e.target.value)}
                      className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none transition-colors focus:border-blue-500"
                    >
                      <option value="IDR">IDR</option>
                      <option value="USD">USD</option>
                      <option value="SGD">SGD</option>
                    </select>
                  </div>

                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                      Gaji Minimum
                    </label>
                    <input
                      type="text"
                      value={payMin}
                      onChange={(e) => setPayMin(e.target.value)}
                      placeholder="Contoh: 8000000"
                      className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none transition-colors focus:border-blue-500"
                    />
                  </div>

                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                      Gaji Maksimum
                    </label>
                    <input
                      type="text"
                      value={payMax}
                      onChange={(e) => setPayMax(e.target.value)}
                      placeholder="Contoh: 15000000"
                      className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none transition-colors focus:border-blue-500"
                    />
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-6 pt-1">
                  <label className="inline-flex cursor-pointer items-center gap-2.5 text-sm text-slate-700">
                    <input
                      type="checkbox"
                      checked={showPay}
                      onChange={(e) => setShowPay(e.target.checked)}
                      className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                    />
                    Tampilkan kisaran gaji di lowongan
                  </label>

                  <label className="inline-flex cursor-pointer items-center gap-2.5 text-sm text-slate-700">
                    <input
                      type="checkbox"
                      checked={advertisePrivately}
                      onChange={(e) => setAdvertisePrivately(e.target.checked)}
                      className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                    />
                    Iklankan secara privat
                  </label>

                  <div className="flex items-center gap-2 text-sm text-slate-700">
                    <span className="text-xs font-semibold text-slate-500">Tier:</span>
                    <select
                      value={adTier}
                      onChange={(e) => setAdTier(e.target.value)}
                      className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 outline-none focus:border-blue-500"
                    >
                      <option value="standar">Standar</option>
                      <option value="unggulan">Unggulan</option>
                    </select>
                  </div>
                </div>
              </section>

              {/* Detail Role / Deskripsi Pekerjaan */}
              <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="font-display text-base font-bold text-slate-900">
                      Detail Role & Kualifikasi
                    </h2>
                    <p className="text-xs text-slate-500">
                      Setiap baris pada tanggung jawab dan kualifikasi akan ditampilkan sebagai poin terpisah.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={addRole}
                    className="cursor-pointer rounded-xl border border-blue-200 bg-blue-50 px-3.5 py-2 text-xs font-semibold text-blue-700 transition-colors hover:bg-blue-100"
                  >
                    + Tambah Role
                  </button>
                </div>

                {roles.length === 0 ? (
                  <div className="rounded-2xl border border-dashed border-slate-200 p-6 text-center text-sm text-slate-500">
                    Belum ada detail role. Klik &ldquo;+ Tambah Role&rdquo; untuk menambahkan deskripsi dan kualifikasi.
                  </div>
                ) : (
                  <div className="space-y-4">
                    {roles.map((role, index) => (
                      <div
                        key={role.key}
                        className="rounded-2xl border border-slate-200 bg-slate-50/50 p-5 space-y-4"
                      >
                        <div className="flex items-center justify-between gap-3">
                          <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                            Role #{index + 1}
                          </span>
                          <button
                            type="button"
                            onClick={() => removeRole(role.key)}
                            className="cursor-pointer text-xs font-semibold text-red-500 hover:text-red-700"
                          >
                            Hapus Role
                          </button>
                        </div>

                        <div className="grid gap-4 sm:grid-cols-2">
                          <div>
                            <label className="mb-1 block text-xs font-semibold text-slate-700">
                              Nama Role
                            </label>
                            <input
                              type="text"
                              value={role.title}
                              onChange={(e) =>
                                updateRole(role.key, "title", e.target.value)
                              }
                              placeholder="Contoh: Frontend Developer"
                              className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm text-slate-900 outline-none focus:border-blue-500"
                            />
                          </div>
                          <div>
                            <label className="mb-1 block text-xs font-semibold text-slate-700">
                              Ringkasan Singkat
                            </label>
                            <input
                              type="text"
                              value={role.summary}
                              onChange={(e) =>
                                updateRole(role.key, "summary", e.target.value)
                              }
                              placeholder="Ringkasan tugas utama role ini..."
                              className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm text-slate-900 outline-none focus:border-blue-500"
                            />
                          </div>
                        </div>

                        <div className="grid gap-4 sm:grid-cols-2">
                          <div>
                            <label className="mb-1 block text-xs font-semibold text-slate-700">
                              Tanggung Jawab (1 poin per baris)
                            </label>
                            <textarea
                              rows={4}
                              value={role.responsibilitiesText}
                              onChange={(e) =>
                                updateRole(
                                  role.key,
                                  "responsibilitiesText",
                                  e.target.value
                                )
                              }
                              placeholder={"Mengembangkan antarmuka web\nBerkolaborasi dengan tim backend"}
                              className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm text-slate-900 outline-none focus:border-blue-500"
                            />
                          </div>
                          <div>
                            <label className="mb-1 block text-xs font-semibold text-slate-700">
                              Kualifikasi (1 poin per baris)
                            </label>
                            <textarea
                              rows={4}
                              value={role.qualificationsText}
                              onChange={(e) =>
                                updateRole(
                                  role.key,
                                  "qualificationsText",
                                  e.target.value
                                )
                              }
                              placeholder={"Menguasai React & TypeScript\nPengalaman minimal 1 tahun"}
                              className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm text-slate-900 outline-none focus:border-blue-500"
                            />
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </section>

              {/* Aksi Simpan */}
              <div className="flex flex-wrap items-center justify-end gap-3 pt-2">
                <Link
                  href="/perusahaan/lowongan-saya"
                  className="rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50"
                >
                  Batal
                </Link>
                <button
                  type="submit"
                  disabled={saving}
                  className="cursor-pointer rounded-xl bg-blue-600 px-6 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {saving ? "Menyimpan..." : "Simpan Perubahan"}
                </button>
              </div>
            </form>
          )}
        </div>
      </main>
    </div>
  );
}
