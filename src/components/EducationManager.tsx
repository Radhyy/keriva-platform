"use client";

import { useEffect, useMemo, useState } from "react";
import { AlertDialog } from "@/components/AlertDialog";
import {
  DEGREE_LEVELS,
  INDONESIAN_SCHOOLS_FALLBACK,
  INDONESIAN_UNIVERSITIES_FALLBACK,
  UNIVERSITY_MAJORS,
} from "@/data/educationOptions";
import type { EducationItem } from "@/lib/profileStore";

type EducationManagerProps = {
  educations: EducationItem[];
  /** Kembalikan pesan error, atau null jika berhasil. */
  onCreate: (values: {
    degree: string;
    major: string;
    institution: string;
    year: string;
  }) => Promise<string | null>;
  onUpdate: (
    id: string,
    values: {
      degree: string;
      major: string;
      institution: string;
      year: string;
    }
  ) => Promise<string | null>;
  onDelete: (id: string) => Promise<string | null>;
};

export function EducationManager({
  educations,
  onCreate,
  onUpdate,
  onDelete,
}: EducationManagerProps) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const [degree, setDegree] = useState("Sarjana (S1)");
  const [major, setMajor] = useState("");
  const [institution, setInstitution] = useState("");
  const [year, setYear] = useState("");

  const [showMajorDropdown, setShowMajorDropdown] = useState(false);
  const [showInstDropdown, setShowInstDropdown] = useState(false);
  const [institutions, setInstitutions] = useState<string[]>(
    INDONESIAN_UNIVERSITIES_FALLBACK
  );
  const [loadingInst, setLoadingInst] = useState(false);
  const [busy, setBusy] = useState(false);
  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const isSchool = degree === "SMA / SMK";

  // Fetch universities or SMA/SMK schools when typing in institution field
  useEffect(() => {
    if (!isModalOpen) return;
    const controller = new AbortController();
    const instType = isSchool ? "school" : "university";
    const timer = setTimeout(async () => {
      setLoadingInst(true);
      try {
        const res = await fetch(
          `/api/institutions?type=${instType}&q=${encodeURIComponent(institution.trim())}`,
          { signal: controller.signal }
        );
        if (res.ok) {
          const data = (await res.json()) as { institutions: string[] };
          setInstitutions(data.institutions);
        }
      } catch {
        // Ignore abort / network errors
      } finally {
        setLoadingInst(false);
      }
    }, 220);

    return () => {
      controller.abort();
      clearTimeout(timer);
    };
  }, [institution, isModalOpen, isSchool]);

  const filteredMajors = useMemo(() => {
    if (isSchool) return [];
    const q = major.trim().toLowerCase();
    if (!q) return UNIVERSITY_MAJORS.slice(0, 12);
    return UNIVERSITY_MAJORS.filter((m) =>
      m.toLowerCase().includes(q)
    ).slice(0, 12);
  }, [major, isSchool]);

  const openAddModal = () => {
    setEditingId(null);
    setDegree("Sarjana (S1)");
    setMajor("");
    setInstitution("");
    setYear("");
    setError(null);
    setInstitutions(INDONESIAN_UNIVERSITIES_FALLBACK);
    setIsModalOpen(true);
  };

  const openEditModal = (item: EducationItem) => {
    setEditingId(item.id);
    setDegree(item.degree);
    setMajor(item.major);
    setInstitution(item.institution);
    setYear(item.year);
    setError(null);
    setInstitutions(
      item.degree === "SMA / SMK"
        ? INDONESIAN_SCHOOLS_FALLBACK
        : INDONESIAN_UNIVERSITIES_FALLBACK
    );
    setIsModalOpen(true);
  };

  const handleDegreeChange = (nextDegree: string) => {
    setDegree(nextDegree);
    setShowMajorDropdown(false);
    setShowInstDropdown(false);
    setInstitutions(
      nextDegree === "SMA / SMK"
        ? INDONESIAN_SCHOOLS_FALLBACK
        : INDONESIAN_UNIVERSITIES_FALLBACK
    );
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!major.trim() || !institution.trim()) return;

    const values = {
      degree,
      major: major.trim(),
      institution: institution.trim(),
      year: year.trim() || "Sedang menempuh",
    };

    setBusy(true);
    setError(null);
    const message = editingId
      ? await onUpdate(editingId, values)
      : await onCreate(values);
    setBusy(false);

    if (message) {
      setError(message);
      return;
    }

    setIsModalOpen(false);
    setEditingId(null);
  };

  const handleDelete = async (id: string) => {
    setBusy(true);
    setError(null);
    const message = await onDelete(id);
    setBusy(false);

    if (message) {
      setError(message);
      return;
    }

    setIsModalOpen(false);
    setEditingId(null);
  };

  return (
    <section>
      <div className="flex items-center justify-between">
        <h2 className="font-display text-xl font-bold text-slate-900">
          Pendidikan
        </h2>
        <button
          type="button"
          onClick={openAddModal}
          className="cursor-pointer text-sm font-semibold text-blue-600 hover:underline"
        >
          + Tambah
        </button>
      </div>

      {/* Daftar Pendidikan */}
      <div className="mt-3 space-y-3">
        {educations.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-200 bg-white p-6 text-center text-xs text-slate-500">
            Belum ada riwayat pendidikan. Klik <strong>+ Tambah</strong> untuk
            menambahkan.
          </div>
        ) : (
          educations.map((edu) => (
            <div
              key={edu.id}
              className="flex items-start justify-between gap-4 rounded-2xl border border-slate-200/80 bg-white p-5"
            >
              <div>
                <h3 className="font-display text-base font-bold text-slate-900">
                  {edu.degree} — {edu.major}
                </h3>
                <p className="mt-0.5 text-sm text-slate-600">
                  {edu.institution}
                </p>
                <p className="mt-1 text-xs text-slate-400">{edu.year}</p>
              </div>
              <button
                type="button"
                onClick={() => openEditModal(edu)}
                aria-label={`Edit ${edu.major}`}
                className="shrink-0 cursor-pointer text-slate-400 transition-colors hover:text-blue-600"
              >
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  className="h-4 w-4"
                  stroke="currentColor"
                  strokeWidth="1.9"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M12 20h9" />
                  <path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z" />
                </svg>
              </button>
            </div>
          ))
        )}
      </div>

      {/* Jendela Melayang (Floating Modal) Tambah / Edit Pendidikan */}
      {isModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="edu-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-4 backdrop-blur-sm"
        >
          <div className="w-full max-w-lg rounded-3xl border border-slate-200 bg-white p-6 shadow-[0_24px_60px_rgba(15,23,42,0.22)] sm:p-7">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h3
                  id="edu-modal-title"
                  className="font-display text-lg font-bold text-slate-900"
                >
                  {editingId ? "Edit Pendidikan" : "Tambah Pendidikan"}
                </h3>
                <p className="mt-0.5 text-xs text-slate-500">
                  Tersimpan otomatis ke profil Keriva kamu.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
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

            <form onSubmit={handleSave} className="mt-5 space-y-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {/* Jenjang */}
                <div>
                  <label
                    htmlFor="edu-degree"
                    className="mb-1.5 block text-xs font-semibold text-slate-700"
                  >
                    Jenjang / Gelar
                  </label>
                  <select
                    id="edu-degree"
                    value={degree}
                    onChange={(e) => handleDegreeChange(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-500 focus:outline-none"
                  >
                    {DEGREE_LEVELS.map((lvl) => (
                      <option key={lvl} value={lvl}>
                        {lvl}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Tahun */}
                <div>
                  <label
                    htmlFor="edu-year"
                    className="mb-1.5 block text-xs font-semibold text-slate-700"
                  >
                    Tahun Lulus / Status
                  </label>
                  <input
                    id="edu-year"
                    type="text"
                    value={year}
                    onChange={(e) => setYear(e.target.value)}
                    placeholder="Contoh: Lulus 2025"
                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none"
                  />
                </div>
              </div>

              {/* Sekolah / Universitas (Live Autocomplete dari API + Fallback) */}
              <div className="relative">
                <label
                  htmlFor="edu-institution"
                  className="mb-1.5 block text-xs font-semibold text-slate-700"
                >
                  {isSchool
                    ? "Nama SMA / SMK / MA"
                    : "Universitas / Perguruan Tinggi"}
                </label>
                <input
                  id="edu-institution"
                  type="text"
                  required
                  value={institution}
                  onFocus={() => setShowInstDropdown(true)}
                  onBlur={() =>
                    setTimeout(() => setShowInstDropdown(false), 180)
                  }
                  onChange={(e) => {
                    setInstitution(e.target.value);
                    setShowInstDropdown(true);
                  }}
                  placeholder={
                    isSchool
                      ? "Ketik nama SMA/SMK (contoh: SMAN 1 Surabaya, SMK Telkom...)"
                      : "Ketik nama universitas (contoh: Universitas Indonesia, ITS...)"
                  }
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none"
                />
                {showInstDropdown && (
                  <div className="absolute z-30 mt-1.5 max-h-48 w-full overflow-y-auto rounded-xl border border-slate-200 bg-white py-1 shadow-lg">
                    {loadingInst && (
                      <p className="px-3.5 py-2 text-xs text-slate-400">
                        {isSchool
                          ? "Mencari data SMA/SMK Indonesia..."
                          : "Mencari universitas..."}
                      </p>
                    )}
                    {!loadingInst && institutions.length === 0 ? (
                      <p className="px-3.5 py-2 text-xs text-slate-500">
                        Tekan simpan untuk memakai &ldquo;{institution}&rdquo;
                      </p>
                    ) : (
                      institutions.map((inst) => (
                        <button
                          key={inst}
                          type="button"
                          onMouseDown={() => {
                            setInstitution(inst);
                            setShowInstDropdown(false);
                          }}
                          className="block w-full cursor-pointer px-3.5 py-2 text-left text-xs text-slate-700 hover:bg-blue-50 hover:text-blue-700"
                        >
                          {inst}
                        </button>
                      ))
                    )}
                  </div>
                )}
              </div>

              {/* Jurusan: Bebas isi sendiri untuk SMA/SMK, Autocomplete untuk Perguruan Tinggi */}
              <div className="relative">
                <label
                  htmlFor="edu-major"
                  className="mb-1.5 block text-xs font-semibold text-slate-700"
                >
                  Jurusan / Program Studi
                </label>
                <input
                  id="edu-major"
                  type="text"
                  required
                  value={major}
                  onFocus={() => {
                    if (!isSchool) setShowMajorDropdown(true);
                  }}
                  onBlur={() =>
                    setTimeout(() => setShowMajorDropdown(false), 180)
                  }
                  onChange={(e) => {
                    setMajor(e.target.value);
                    if (!isSchool) setShowMajorDropdown(true);
                  }}
                  placeholder={
                    isSchool
                      ? "Isi jurusan sendiri (contoh: IPA, IPS, TKJ, RPL)"
                      : "Ketik jurusan (contoh: Teknik Informatika, Manajemen...)"
                  }
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none"
                />
                {!isSchool && showMajorDropdown && (
                  <div className="absolute z-30 mt-1.5 max-h-48 w-full overflow-y-auto rounded-xl border border-slate-200 bg-white py-1 shadow-lg">
                    {filteredMajors.length === 0 ? (
                      <p className="px-3.5 py-2 text-xs text-slate-500">
                        Tekan simpan untuk memakai jurusan &ldquo;{major}&rdquo;
                      </p>
                    ) : (
                      filteredMajors.map((item) => (
                        <button
                          key={item}
                          type="button"
                          onMouseDown={() => {
                            setMajor(item);
                            setShowMajorDropdown(false);
                          }}
                          className="block w-full cursor-pointer px-3.5 py-2 text-left text-xs text-slate-700 hover:bg-blue-50 hover:text-blue-700"
                        >
                          {item}
                        </button>
                      ))
                    )}
                  </div>
                )}
              </div>

              {error && (
                <p className="rounded-xl bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-600">
                  {error}
                </p>
              )}

              <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
                {editingId ? (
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
                    onClick={() => setIsModalOpen(false)}
                    className="cursor-pointer rounded-full border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    disabled={busy}
                    className="cursor-pointer rounded-full bg-blue-600 px-5 py-2 text-xs font-semibold text-white shadow-sm shadow-blue-600/20 hover:bg-blue-700 disabled:opacity-60"
                  >
                    {busy
                      ? "Menyimpan..."
                      : editingId
                        ? "Simpan Perubahan"
                        : "Simpan Pendidikan"}
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}

      <AlertDialog
        open={confirmDeleteOpen && Boolean(editingId)}
        variant="delete"
        title="Hapus Riwayat Pendidikan?"
        description="Data pendidikan ini akan dihapus dari profil Anda."
        confirmLabel="Ya, Hapus"
        busy={busy}
        onCancel={() => setConfirmDeleteOpen(false)}
        onConfirm={async () => {
          if (!editingId) return;
          setConfirmDeleteOpen(false);
          await handleDelete(editingId);
        }}
      />
    </section>
  );
}
