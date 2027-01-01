"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { EducationManager } from "@/components/EducationManager";
import { Footer } from "@/components/Footer";
import { KerivaLoader } from "@/components/KerivaLoader";
import { CertificateViewer, isImageType, isPdfType } from "@/components/CertificateViewer";
import { Navbar } from "@/components/Navbar";
import {
  PROFILE_REMINDER_SESSION_KEY,
  ProfileReminderModal,
} from "@/components/ProfileReminderModal";
import {
  ProfileItemModal,
  type ProfileField,
} from "@/components/ProfileItemModal";
import { MyApplicationsView } from "@/components/MyApplicationsView";
import {
  type CareerItem,
  type CertificationItem,
  type LanguageItem,
  type Preferences,
  type ProjectItem,
  type ReferenceItem,
  useProfileStore,
} from "@/lib/profileStore";

type TabKey = "profil" | "preferensi" | "dokumen" | "lamaran" | "visibilitas";

const TABS: { key: TabKey; label: string }[] = [
  { key: "profil", label: "Profil" },
  { key: "preferensi", label: "Preferensi" },
  { key: "dokumen", label: "Dokumen" },
  { key: "lamaran", label: "Lamaran Saya" },
  { key: "visibilitas", label: "Visibilitas" },
];

const PERSONAL_FIELDS: ProfileField[] = [
  { name: "fullName", label: "Nama Lengkap", required: true },
  { name: "headline", label: "Headline", placeholder: "Contoh: Frontend Developer" },
  { name: "phone", label: "Nomor Telepon", placeholder: "Contoh: 0812xxxxxxx" },
  { name: "location", label: "Tinggal di", placeholder: "Contoh: Sidoarjo, Jawa Timur" },
  {
    name: "profileSlug",
    label: "Username Profil",
    placeholder: "Contoh: rendi-ardiansyah",
  },
];

const CAREER_FIELDS: ProfileField[] = [
  { name: "role", label: "Posisi", placeholder: "Contoh: Frontend Developer", required: true },
  { name: "company", label: "Perusahaan", placeholder: "Contoh: PT Wowrack Indonesia", required: true },
  { name: "period", label: "Periode", placeholder: "Contoh: Jan 2024 – Sekarang" },
  { name: "description", label: "Deskripsi", type: "textarea", placeholder: "Ringkasan tanggung jawab..." },
];

const CERTIFICATION_FIELDS: ProfileField[] = [
  { name: "title", label: "Nama Sertifikasi / Lisensi", required: true },
  { name: "issuer", label: "Penerbit", placeholder: "Contoh: AWS, Google" },
  { name: "year", label: "Tahun Terbit", placeholder: "Contoh: 2025" },
  {
    name: "credentialUrl",
    label: "URL Kredensial",
    placeholder: "Contoh: https://...",
  },
];

const LANGUAGE_FIELDS: ProfileField[] = [
  { name: "name", label: "Bahasa", placeholder: "Contoh: Bahasa Inggris", required: true },
  {
    name: "level",
    label: "Tingkat Kemahiran",
    placeholder: "Contoh: Profesional / Menengah / Bahasa Ibu",
  },
];

const PROJECT_FIELDS: ProfileField[] = [
  { name: "title", label: "Judul Proyek", required: true },
  { name: "stack", label: "Teknologi", placeholder: "Contoh: Next.js · Tailwind CSS" },
  { name: "summary", label: "Ringkasan", type: "textarea", placeholder: "Deskripsi singkat proyek..." },
  { name: "url", label: "Tautan Proyek", placeholder: "Contoh: https://..." },
];

const REFERENCE_FIELDS: ProfileField[] = [
  { name: "name", label: "Nama Pemberi Referensi", required: true },
  { name: "title", label: "Jabatan" },
  { name: "company", label: "Perusahaan" },
  { name: "email", label: "Email" },
  { name: "phone", label: "Nomor Telepon" },
  { name: "relationship", label: "Hubungan", placeholder: "Contoh: Mantan Atasan" },
];

const PREFERENCE_FIELDS: {
  key: keyof Preferences;
  label: string;
  placeholder: string;
}[] = [
  { key: "availability", label: "Ketersediaan", placeholder: "Contoh: Bisa mulai segera" },
  { key: "desiredRole", label: "Posisi yang dicari", placeholder: "Contoh: Website Developer" },
  {
    key: "jobType",
    label: "Jenis pekerjaan yang diharapkan",
    placeholder: "Contoh: Penuh waktu / Kontrak",
  },
  {
    key: "expectedLocation",
    label: "Lokasi yang diharapkan",
    placeholder: "Contoh: Sidoarjo, Jawa Timur",
  },
  { key: "workRights", label: "Hak bekerja", placeholder: "Contoh: Indonesia" },
  {
    key: "expectedSalary",
    label: "Gaji yang diharapkan",
    placeholder: "Contoh: IDR 2.000.000 per bulan",
  },
];

type ModalState =
  | { kind: "personal" }
  | { kind: "career"; item?: CareerItem }
  | { kind: "certification"; item?: CertificationItem }
  | { kind: "language"; item?: LanguageItem }
  | { kind: "project"; item?: ProjectItem }
  | { kind: "reference"; item?: ReferenceItem }
  | { kind: "preference"; key: keyof Preferences }
  | null;

export default function ProfilePage() {
  const {
    profile,
    status,
    reload,
    updateProfile,
    createItem,
    updateItem,
    saveCertification,
    deleteItem,
  } = useProfileStore();

  const [viewCert, setViewCert] = useState<CertificationItem | null>(null);
  const [reminderDismissed, setReminderDismissed] = useState(() => {
    if (typeof window === "undefined") return false;
    try {
      return (
        window.sessionStorage.getItem(PROFILE_REMINDER_SESSION_KEY) === "1"
      );
    } catch {
      return false;
    }
  });
  const [activeTab, setActiveTab] = useState<TabKey>("profil");
  const [modal, setModal] = useState<ModalState>(null);
  const [summaryDraft, setSummaryDraft] = useState<string | null>(null);
  const [summaryBusy, setSummaryBusy] = useState(false);

  const [addingSkill, setAddingSkill] = useState(false);
  const [newSkill, setNewSkill] = useState("");
  const [skillBusy, setSkillBusy] = useState(false);
  const [skillError, setSkillError] = useState<string | null>(null);

  const closeModal = () => setModal(null);

  if (status === "loading") {
    return (
      <div className="min-h-screen bg-slate-50/50 text-slate-900">
        <Navbar />
        <main className="mx-auto flex max-w-6xl items-center justify-center px-4 pt-40 pb-20">
          <KerivaLoader label="Memuat profil..." />
        </main>
        <Footer />
      </div>
    );
  }

  if (status !== "authenticated" || !profile) {
    return (
      <div className="min-h-screen bg-slate-50/50 text-slate-900">
        <Navbar />
        <main className="mx-auto flex max-w-6xl flex-col items-center justify-center px-4 pt-40 pb-20 text-center">
          <h1 className="font-display text-2xl font-bold text-slate-900">
            {status === "unauthenticated"
              ? "Masuk untuk mengelola profilmu"
              : "Gagal memuat profil"}
          </h1>
          <p className="mt-2 max-w-md text-sm text-slate-500">
            {status === "unauthenticated"
              ? "Kamu perlu masuk terlebih dahulu untuk melihat dan mengubah data profil."
              : "Terjadi kesalahan saat mengambil data profil. Coba muat ulang halaman."}
          </p>
          <Link
            href="/login"
            className="mt-6 inline-flex items-center rounded-full bg-blue-600 px-6 py-3 text-sm font-semibold text-white shadow-sm shadow-blue-600/20 transition-colors hover:bg-blue-700"
          >
            Masuk / Daftar
          </Link>
        </main>
        <Footer />
      </div>
    );
  }

  const { personal, preferences } = profile;

  // Hitung kekuatan profil berdasarkan kelengkapan tiap bagian.
  const completenessChecks = [
    personal.fullName,
    personal.headline,
    personal.phone,
    personal.location,
    profile.summary,
    profile.educations.length > 0,
    profile.careers.length > 0,
    profile.certifications.length > 0,
    profile.skills.length > 0,
    profile.languages.length > 0,
    profile.projects.length > 0,
  ];
  const completeness = Math.round(
    (completenessChecks.filter(Boolean).length / completenessChecks.length) * 100
  );

  const handleSaveSummary = async () => {
    setSummaryBusy(true);
    await updateProfile({ summary: summaryDraft ?? "" });
    setSummaryBusy(false);
    setSummaryDraft(null);
  };

  const handleAddSkill = async (event: React.FormEvent) => {
    event.preventDefault();
    const trimmed = newSkill.trim();
    if (!trimmed) return;
    setSkillBusy(true);
    setSkillError(null);
    const message = await createItem("skills", { name: trimmed });
    setSkillBusy(false);
    if (message) {
      setSkillError(message);
      return;
    }
    setNewSkill("");
    setAddingSkill(false);
  };

  const handleDeleteSkill = async (id: string) => {
    setSkillError(null);
    const message = await deleteItem("skills", id);
    if (message) setSkillError(message);
  };

  const handleToggleVisibility = async () => {
    await updateProfile({ isPublic: !profile.isPublic });
  };

  // Konten jendela melayang sesuai konteks.
  let modalNode: React.ReactNode = null;
  if (modal?.kind === "personal") {
    modalNode = (
      <ProfileItemModal
        title="Edit Profil"
        description="Perbarui informasi utama yang tampil di profil publikmu."
        fields={PERSONAL_FIELDS}
        avatar={{
          currentUrl: personal.avatarUrl,
          initials: initials(personal.fullName),
          onUploaded: reload,
        }}
        initialValues={{
          fullName: personal.fullName,
          headline: personal.headline,
          phone: personal.phone,
          location: personal.location,
          profileSlug: personal.profileSlug,
        }}
        onSubmit={(values) =>
          updateProfile({
            fullName: values.fullName,
            headline: values.headline,
            phone: values.phone,
            location: values.location,
            profileSlug: values.profileSlug,
          })
        }
        onClose={closeModal}
      />
    );
  } else if (modal?.kind === "career") {
    const item = modal.item;
    modalNode = (
      <ProfileItemModal
        title={item ? "Edit Riwayat Karier" : "Tambah Riwayat Karier"}
        fields={CAREER_FIELDS}
        initialValues={
          item
            ? {
                role: item.role,
                company: item.company,
                period: item.period,
                description: item.description,
              }
            : undefined
        }
        submitLabel={item ? "Simpan Perubahan" : "Tambah"}
        onSubmit={(values) =>
          item
            ? updateItem("careers", item.id, values)
            : createItem("careers", values)
        }
        onDelete={item ? () => deleteItem("careers", item.id) : undefined}
        onClose={closeModal}
      />
    );
  } else if (modal?.kind === "certification") {
    const item = modal.item;
    modalNode = (
      <ProfileItemModal
        title={item ? "Edit Sertifikasi" : "Tambah Lisensi & Sertifikasi"}
        description="Unggah salinan sertifikat (PDF, JPG, PNG, dll) bila ada. Berkas bersifat opsional."
        fields={CERTIFICATION_FIELDS}
        attachment={{
          label: "Berkas Sertifikat",
          hint: "PDF, JPG, PNG, WebP, GIF, DOC, DOCX. Maksimal 10 MB.",
          accept:
            "application/pdf,image/jpeg,image/png,image/webp,image/gif,.doc,.docx",
          maxMb: 10,
          currentName: item?.fileName || undefined,
          currentUrl: item?.fileUrl || undefined,
        }}
        initialValues={
          item
            ? {
                title: item.title,
                issuer: item.issuer,
                year: item.year,
                credentialUrl: item.credentialUrl,
              }
            : undefined
        }
        submitLabel={item ? "Simpan Perubahan" : "Tambah"}
        onSubmit={(values, extra) =>
          saveCertification(
            item ? item.id : null,
            values,
            extra.file,
            extra.removeFile
          )
        }
        onDelete={
          item ? () => deleteItem("certifications", item.id) : undefined
        }
        onClose={closeModal}
      />
    );
  } else if (modal?.kind === "language") {
    const item = modal.item;
    modalNode = (
      <ProfileItemModal
        title={item ? "Edit Bahasa" : "Tambah Bahasa"}
        fields={LANGUAGE_FIELDS}
        initialValues={
          item ? { name: item.name, level: item.level } : undefined
        }
        submitLabel={item ? "Simpan Perubahan" : "Tambah"}
        onSubmit={(values) =>
          item
            ? updateItem("languages", item.id, values)
            : createItem("languages", values)
        }
        onDelete={item ? () => deleteItem("languages", item.id) : undefined}
        onClose={closeModal}
      />
    );
  } else if (modal?.kind === "project") {
    const item = modal.item;
    modalNode = (
      <ProfileItemModal
        title={item ? "Edit Proyek" : "Tambah Proyek"}
        fields={PROJECT_FIELDS}
        initialValues={
          item
            ? {
                title: item.title,
                stack: item.stack,
                summary: item.summary,
                url: item.url,
              }
            : undefined
        }
        submitLabel={item ? "Simpan Perubahan" : "Tambah"}
        onSubmit={(values) =>
          item
            ? updateItem("projects", item.id, values)
            : createItem("projects", values)
        }
        onDelete={item ? () => deleteItem("projects", item.id) : undefined}
        onClose={closeModal}
      />
    );
  } else if (modal?.kind === "reference") {
    const item = modal.item;
    modalNode = (
      <ProfileItemModal
        title={item ? "Edit Referensi" : "Tambah Referensi"}
        description="Referensi memperkuat lamaranmu saat dikirim ke perusahaan."
        fields={REFERENCE_FIELDS}
        initialValues={
          item
            ? {
                name: item.name,
                title: item.title,
                company: item.company,
                email: item.email,
                phone: item.phone,
                relationship: item.relationship,
              }
            : undefined
        }
        submitLabel={item ? "Simpan Perubahan" : "Tambah"}
        onSubmit={(values) =>
          item
            ? updateItem("references", item.id, values)
            : createItem("references", values)
        }
        onDelete={item ? () => deleteItem("references", item.id) : undefined}
        onClose={closeModal}
      />
    );
  } else if (modal?.kind === "preference") {
    const prefField = PREFERENCE_FIELDS.find((f) => f.key === modal.key);
    if (prefField) {
      modalNode = (
        <ProfileItemModal
          title={prefField.label}
          description="Perbarui preferensi kerjamu agar perusahaan tahu ekspektasimu."
          fields={[
            {
              name: "value",
              label: prefField.label,
              placeholder: prefField.placeholder,
            },
          ]}
          initialValues={{ value: preferences[prefField.key] }}
          onSubmit={(values) =>
            updateProfile({
              preferences: { [prefField.key]: values.value },
            })
          }
          onClose={closeModal}
        />
      );
    }
  }

  return (
    <div className="min-h-screen bg-slate-50/50 text-slate-900">
      <Navbar />

      <main className="mx-auto max-w-6xl px-4 pt-28 pb-20 sm:px-6 lg:px-8">
        {/* Kartu Header Profil */}
        <section className="overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-[0_10px_34px_rgba(15,23,42,0.04)]">
          {/* Banner */}
          <div className="relative h-36 w-full overflow-hidden bg-blue-600 sm:h-48">
            <Image
              src={personal.bannerUrl || "/border2.jpg"}
              alt="Banner profil Keriva"
              fill
              priority
              className="object-cover"
            />
          </div>

          {/* Info User */}
          <div className="px-6 pb-7 sm:px-8">
            <div className="relative flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              {/* Avatar */}
              <div className="relative -mt-12 flex h-24 w-24 items-center justify-center overflow-hidden rounded-2xl border-4 border-white bg-blue-50 text-2xl font-bold text-blue-600 shadow-md sm:h-28 sm:w-28">
                {personal.avatarUrl ? (
                  <Image
                    src={personal.avatarUrl}
                    alt={`Foto profil ${personal.fullName}`}
                    fill
                    sizes="112px"
                    className="object-cover"
                  />
                ) : (
                  <span className="font-display">{initials(personal.fullName)}</span>
                )}
              </div>

              <button
                type="button"
                onClick={() => setModal({ kind: "personal" })}
                className="inline-flex w-fit cursor-pointer items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 transition-colors hover:border-blue-300 hover:text-blue-600"
              >
                <PencilIcon />
                <span>Edit Profil</span>
              </button>
            </div>

            <div className="mt-4">
              <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                {personal.fullName}
              </h1>
              {personal.headline && (
                <p className="mt-1 text-sm font-medium text-blue-600">
                  {personal.headline}
                </p>
              )}

              <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-slate-500 sm:text-sm">
                {personal.location && (
                  <span className="inline-flex items-center gap-1.5">
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      className="h-4 w-4 text-slate-400"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                    >
                      <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
                      <circle cx="12" cy="10" r="3" />
                    </svg>
                    {personal.location}
                  </span>
                )}

                <span className="inline-flex items-center gap-1.5">
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    className="h-4 w-4 text-slate-400"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <rect x="2" y="4" width="20" height="16" rx="2" />
                    <path d="M22 7l-10 6L2 7" />
                  </svg>
                  {personal.email}
                </span>

                {personal.profileSlug && (
                  <span className="inline-flex items-center gap-1.5 text-blue-600">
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
                      <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
                      <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
                    </svg>
                    keriva.id/{personal.profileSlug}
                  </span>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* Navigasi Tab */}
        <div className="mt-6 flex items-center gap-2 overflow-x-auto border-b border-slate-200 pb-px [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {TABS.map((tab) => {
            const active = activeTab === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => setActiveTab(tab.key)}
                className={`inline-flex cursor-pointer items-center gap-2 border-b-2 px-4 py-3 text-sm font-semibold whitespace-nowrap transition-colors ${
                  active
                    ? "border-blue-600 text-blue-600"
                    : "border-transparent text-slate-500 hover:text-slate-800"
                }`}
              >
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Konten Utama */}
        <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Kolom Kiri */}
          <div
            className={`space-y-8 ${
              activeTab === "profil" ? "lg:col-span-8" : "lg:col-span-12"
            }`}
          >
            {activeTab === "profil" ? (
              <>
                {/* Ringkasan Pribadi */}
                <section>
                  <div className="flex items-center justify-between">
                    <h2 className="font-display text-xl font-bold text-slate-900">
                      Ringkasan Pribadi
                    </h2>
                    {summaryDraft === null ? (
                      <button
                        type="button"
                        onClick={() => setSummaryDraft(profile.summary)}
                        className="cursor-pointer text-xs font-semibold text-blue-600 hover:underline"
                      >
                        Edit
                      </button>
                    ) : (
                      <div className="flex items-center gap-3">
                        <button
                          type="button"
                          onClick={() => setSummaryDraft(null)}
                          className="cursor-pointer text-xs font-semibold text-slate-500 hover:underline"
                        >
                          Batal
                        </button>
                        <button
                          type="button"
                          onClick={handleSaveSummary}
                          disabled={summaryBusy}
                          className="cursor-pointer text-xs font-semibold text-blue-600 hover:underline disabled:opacity-60"
                        >
                          {summaryBusy ? "Menyimpan..." : "Simpan"}
                        </button>
                      </div>
                    )}
                  </div>

                  <div className="mt-3 rounded-2xl border border-slate-200/80 bg-white p-5">
                    {summaryDraft !== null ? (
                      <textarea
                        rows={3}
                        value={summaryDraft}
                        onChange={(e) => setSummaryDraft(e.target.value)}
                        className="w-full resize-none rounded-xl border border-blue-200 p-3 text-sm text-slate-700 focus:border-blue-500 focus:outline-none"
                      />
                    ) : (
                      <div className="flex items-start justify-between gap-4">
                        <p className="text-sm leading-relaxed text-slate-600">
                          {profile.summary || (
                            <span className="text-slate-400">
                              Belum ada ringkasan. Klik Edit untuk menambahkan.
                            </span>
                          )}
                        </p>
                        <button
                          type="button"
                          onClick={() => setSummaryDraft(profile.summary)}
                          aria-label="Edit ringkasan pribadi"
                          className="shrink-0 cursor-pointer text-slate-400 hover:text-blue-600"
                        >
                          <PencilIcon />
                        </button>
                      </div>
                    )}
                  </div>
                </section>

                {/* Riwayat Karier */}
                <section>
                  <div className="flex items-center justify-between">
                    <h2 className="font-display text-xl font-bold text-slate-900">
                      Riwayat Karier
                    </h2>
                    <button
                      type="button"
                      onClick={() => setModal({ kind: "career" })}
                      className="cursor-pointer text-sm font-semibold text-blue-600 hover:underline"
                    >
                      + Tambah
                    </button>
                  </div>

                  <div className="mt-3 space-y-3">
                    {profile.careers.length === 0 ? (
                      <EmptyState text="Belum ada riwayat karier." />
                    ) : (
                      profile.careers.map((career) => (
                        <div
                          key={career.id}
                          className="flex items-start justify-between gap-4 rounded-2xl border border-slate-200/80 bg-white p-5"
                        >
                          <div>
                            <h3 className="font-display text-base font-bold text-slate-900">
                              {career.role}
                            </h3>
                            <p className="mt-0.5 text-sm font-medium text-blue-600">
                              {career.company}
                            </p>
                            {career.period && (
                              <p className="mt-1 text-xs text-slate-400">
                                {career.period}
                              </p>
                            )}
                            {career.description && (
                              <p className="mt-2.5 text-sm leading-relaxed text-slate-600">
                                {career.description}
                              </p>
                            )}
                          </div>
                          <button
                            type="button"
                            onClick={() =>
                              setModal({ kind: "career", item: career })
                            }
                            aria-label={`Edit ${career.role}`}
                            className="shrink-0 cursor-pointer text-slate-400 hover:text-blue-600"
                          >
                            <PencilIcon />
                          </button>
                        </div>
                      ))
                    )}
                  </div>
                </section>

                {/* Pendidikan */}
                <EducationManager
                  educations={profile.educations}
                  onCreate={(values) => createItem("educations", values)}
                  onUpdate={(id, values) =>
                    updateItem("educations", id, values)
                  }
                  onDelete={(id) => deleteItem("educations", id)}
                />

                {/* Lisensi & Sertifikasi */}
                <section>
                  <div className="flex items-center justify-between">
                    <h2 className="font-display text-xl font-bold text-slate-900">
                      Lisensi &amp; Sertifikasi
                    </h2>
                    <button
                      type="button"
                      onClick={() => setModal({ kind: "certification" })}
                      className="cursor-pointer text-sm font-semibold text-blue-600 hover:underline"
                    >
                      + Tambah
                    </button>
                  </div>

                  <div className="mt-3 space-y-3">
                    {profile.certifications.length === 0 ? (
                      <EmptyState text="Belum ada lisensi atau sertifikasi." />
                    ) : (
                      profile.certifications.map((cert) => (
                        <div
                          key={cert.id}
                          className="flex items-start justify-between gap-4 rounded-2xl border border-slate-200/80 bg-white p-5"
                        >
                          <div className="flex items-start gap-4">
                            {cert.fileUrl ? (
                              <button
                                type="button"
                                onClick={() => setViewCert(cert)}
                                aria-label={`Lihat sertifikat ${cert.title}`}
                                className="group relative mt-0.5 flex h-16 w-20 shrink-0 cursor-pointer items-center justify-center overflow-hidden rounded-xl border border-slate-200 bg-slate-50 transition-all hover:border-blue-300 hover:shadow-md"
                              >
                                {isImageType(cert.fileType) ? (
                                  // eslint-disable-next-line @next/next/no-img-element
                                  <img
                                    src={cert.fileUrl}
                                    alt={`Sertifikat ${cert.title}`}
                                    className="h-full w-full object-cover"
                                  />
                                ) : (
                                  <span
                                    className={`flex h-full w-full flex-col items-center justify-center text-[11px] font-bold ${
                                      isPdfType(cert.fileType)
                                        ? "bg-red-50 text-red-600"
                                        : "bg-blue-50 text-blue-600"
                                    }`}
                                  >
                                    {isPdfType(cert.fileType) ? "PDF" : "DOC"}
                                  </span>
                                )}
                                <span className="absolute inset-0 flex items-center justify-center bg-slate-900/0 text-[10px] font-semibold text-white opacity-0 transition-all group-hover:bg-slate-900/45 group-hover:opacity-100">
                                  Lihat
                                </span>
                              </button>
                            ) : (
                            <div className="mt-0.5 flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                              <svg
                                viewBox="0 0 24 24"
                                fill="none"
                                className="h-5 w-5"
                                stroke="currentColor"
                                strokeWidth="1.9"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                aria-hidden="true"
                              >
                                <circle cx="12" cy="8" r="6" />
                                <path d="M8.21 13.89L7 23l5-3 5 3-1.21-9.12" />
                              </svg>
                            </div>
                            )}
                            <div>
                              <h3 className="font-display text-base font-bold text-slate-900">
                                {cert.title}
                              </h3>
                              {cert.issuer && (
                                <p className="mt-0.5 text-sm text-slate-600">
                                  {cert.issuer}
                                </p>
                              )}
                              <div className="mt-1 flex flex-wrap items-center gap-3">
                                {cert.year && (
                                  <span className="text-xs text-slate-400">
                                    Diterbitkan {cert.year}
                                  </span>
                                )}
                                {cert.credentialUrl && (
                                  <a
                                    href={cert.credentialUrl}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="text-xs font-semibold text-blue-600 hover:underline"
                                  >
                                    Lihat kredensial
                                  </a>
                                )}
                                {cert.fileUrl && (
                                  <span className="rounded-md bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-700">
                                    Berkas terlampir
                                  </span>
                                )}
                              </div>
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() =>
                              setModal({ kind: "certification", item: cert })
                            }
                            aria-label={`Edit ${cert.title}`}
                            className="shrink-0 cursor-pointer text-slate-400 hover:text-blue-600"
                          >
                            <PencilIcon />
                          </button>
                        </div>
                      ))
                    )}
                  </div>
                </section>

                {/* Keahlian */}
                <section>
                  <div className="flex items-center justify-between">
                    <h2 className="font-display text-xl font-bold text-slate-900">
                      Keahlian
                    </h2>
                    <button
                      type="button"
                      onClick={() => setAddingSkill((prev) => !prev)}
                      className="cursor-pointer text-sm font-semibold text-blue-600 hover:underline"
                    >
                      {addingSkill ? "Batal" : "+ Tambah"}
                    </button>
                  </div>

                  <div className="mt-3 rounded-2xl border border-slate-200/80 bg-white p-5">
                    {profile.skills.length === 0 ? (
                      <p className="text-xs text-slate-400">
                        Belum ada keahlian.
                      </p>
                    ) : (
                      <div className="flex flex-wrap gap-2">
                        {profile.skills.map((skill) => (
                          <span
                            key={skill.id}
                            className="inline-flex items-center gap-1.5 rounded-full border border-blue-100 bg-blue-50/70 px-3.5 py-1.5 text-xs font-medium text-slate-700"
                          >
                            {skill.name}
                            <button
                              type="button"
                              onClick={() => handleDeleteSkill(skill.id)}
                              aria-label={`Hapus keahlian ${skill.name}`}
                              className="cursor-pointer text-slate-400 hover:text-blue-600"
                            >
                              ×
                            </button>
                          </span>
                        ))}
                      </div>
                    )}

                    {addingSkill && (
                      <form
                        onSubmit={handleAddSkill}
                        className="mt-4 flex items-center gap-2"
                      >
                        <input
                          type="text"
                          value={newSkill}
                          onChange={(e) => setNewSkill(e.target.value)}
                          placeholder="Tambahkan keahlian baru..."
                          className="flex-1 rounded-full border border-slate-200 px-4 py-2 text-xs text-slate-900 focus:border-blue-500 focus:outline-none"
                        />
                        <button
                          type="submit"
                          disabled={skillBusy}
                          className="cursor-pointer rounded-full bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
                        >
                          {skillBusy ? "Menyimpan..." : "Simpan"}
                        </button>
                      </form>
                    )}

                    {skillError && (
                      <p className="mt-3 rounded-xl bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-600">
                        {skillError}
                      </p>
                    )}
                  </div>
                </section>

                {/* Bahasa */}
                <section>
                  <div className="flex items-center justify-between">
                    <h2 className="font-display text-xl font-bold text-slate-900">
                      Bahasa
                    </h2>
                    <button
                      type="button"
                      onClick={() => setModal({ kind: "language" })}
                      className="cursor-pointer text-sm font-semibold text-blue-600 hover:underline"
                    >
                      + Tambah
                    </button>
                  </div>

                  <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
                    {profile.languages.length === 0 ? (
                      <EmptyState text="Belum ada data bahasa." />
                    ) : (
                      profile.languages.map((lang) => (
                        <div
                          key={lang.id}
                          className="flex items-center justify-between rounded-2xl border border-slate-200/80 bg-white px-5 py-4"
                        >
                          <div>
                            <p className="font-display text-sm font-bold text-slate-900">
                              {lang.name}
                            </p>
                            {lang.level && (
                              <p className="text-xs text-slate-500">
                                {lang.level}
                              </p>
                            )}
                          </div>
                          <button
                            type="button"
                            onClick={() =>
                              setModal({ kind: "language", item: lang })
                            }
                            aria-label={`Edit ${lang.name}`}
                            className="cursor-pointer text-slate-400 hover:text-blue-600"
                          >
                            <PencilIcon />
                          </button>
                        </div>
                      ))
                    )}
                  </div>
                </section>

                {/* Portofolio & Proyek */}
                <section>
                  <div className="flex items-center justify-between">
                    <h2 className="font-display text-xl font-bold text-slate-900">
                      Portofolio &amp; Proyek
                    </h2>
                    <button
                      type="button"
                      onClick={() => setModal({ kind: "project" })}
                      className="cursor-pointer text-sm font-semibold text-blue-600 hover:underline"
                    >
                      + Tambah
                    </button>
                  </div>

                  <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
                    {profile.projects.length === 0 ? (
                      <EmptyState text="Belum ada proyek yang ditambahkan." />
                    ) : (
                      profile.projects.map((project) => (
                        <div
                          key={project.id}
                          className="flex items-start justify-between gap-3 rounded-2xl border border-slate-200/80 bg-white p-5"
                        >
                          <div>
                            <h3 className="font-display text-sm font-bold text-slate-900">
                              {project.title}
                            </h3>
                            {project.stack && (
                              <p className="mt-1 text-[11px] font-semibold text-blue-600">
                                {project.stack}
                              </p>
                            )}
                            {project.summary && (
                              <p className="mt-2 text-xs leading-relaxed text-slate-500">
                                {project.summary}
                              </p>
                            )}
                            {project.url && (
                              <a
                                href={project.url}
                                target="_blank"
                                rel="noreferrer"
                                className="mt-2 inline-block text-xs font-semibold text-blue-600 hover:underline"
                              >
                                Buka proyek
                              </a>
                            )}
                          </div>
                          <button
                            type="button"
                            onClick={() =>
                              setModal({ kind: "project", item: project })
                            }
                            aria-label={`Edit ${project.title}`}
                            className="shrink-0 cursor-pointer text-slate-400 hover:text-blue-600"
                          >
                            <PencilIcon />
                          </button>
                        </div>
                      ))
                    )}
                  </div>
                </section>
              </>
            ) : activeTab === "preferensi" ? (
              <section>
                <h2 className="font-display text-xl font-bold text-slate-900">
                  Preferensi kerja
                </h2>

                <div className="mt-4 divide-y divide-slate-100 rounded-2xl border border-slate-200/80 bg-white">
                  {PREFERENCE_FIELDS.map((pref) => {
                    const value = preferences[pref.key];
                    const isSet = value.trim().length > 0;
                    return (
                      <div
                        key={pref.key}
                        className="flex items-start justify-between gap-4 px-6 py-5"
                      >
                        <div>
                          <h3 className="font-display text-sm font-bold text-slate-900 sm:text-base">
                            {pref.label}
                          </h3>
                          <p
                            className={`mt-1 text-sm ${
                              isSet ? "text-slate-600" : "text-slate-400"
                            }`}
                          >
                            {isSet ? value : "Tidak ditentukan"}
                          </p>
                        </div>

                        <button
                          type="button"
                          onClick={() =>
                            setModal({ kind: "preference", key: pref.key })
                          }
                          aria-label={`Ubah ${pref.label}`}
                          className="mt-0.5 shrink-0 cursor-pointer rounded-full p-1.5 text-slate-500 transition-colors hover:bg-blue-50 hover:text-blue-600"
                        >
                          {isSet ? (
                            <PencilIcon />
                          ) : (
                            <svg
                              viewBox="0 0 24 24"
                              fill="none"
                              className="h-4 w-4"
                              stroke="currentColor"
                              strokeWidth="2.2"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              aria-hidden="true"
                            >
                              <line x1="12" y1="5" x2="12" y2="19" />
                              <line x1="5" y1="12" x2="19" y2="12" />
                            </svg>
                          )}
                        </button>
                      </div>
                    );
                  })}
                </div>
              </section>
            ) : activeTab === "dokumen" ? (
              <div className="space-y-10">
                {/* Bagian CV */}
                <section>
                  <h2 className="font-display text-xl font-bold text-slate-900">
                    CV
                  </h2>
                  <p className="mt-1 text-sm text-slate-500">
                    CV utamamu{" "}
                    <span className="underline decoration-slate-300 underline-offset-4">
                      bisa dilihat perusahaan
                    </span>
                    .
                  </p>

                  {profile.cv.url ? (
                    <div className="mt-4 flex flex-col items-start justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 sm:flex-row sm:items-center">
                      <div className="flex items-center gap-3.5">
                        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-red-50 text-xs font-bold text-red-600">
                          PDF
                        </span>
                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold text-slate-900">
                            {profile.cv.fileName || "CV ATS.pdf"}
                          </p>
                          <p className="text-xs text-slate-500">
                            {profile.cv.generatedAt
                              ? `Dibuat ${new Date(
                                  profile.cv.generatedAt
                                ).toLocaleDateString("id-ID", {
                                  day: "numeric",
                                  month: "long",
                                  year: "numeric",
                                })}`
                              : "CV ATS tersimpan"}
                          </p>
                        </div>
                      </div>
                      <a
                        href={profile.cv.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex shrink-0 items-center gap-2 rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50"
                      >
                        Unduh CV
                      </a>
                    </div>
                  ) : (
                    <div className="mt-4 rounded-2xl border border-dashed border-slate-200 bg-white p-6 text-center text-xs text-slate-500">
                      Belum ada dokumen CV. Buat CV berstandar ATS otomatis dari
                      data profilmu di bawah ini.
                    </div>
                  )}

                  {/* Kartu Generate CV ATS */}
                  <div className="mt-4 flex flex-col items-start justify-between gap-4 rounded-2xl border border-blue-100 bg-white p-6 shadow-[0_8px_24px_rgba(37,99,235,0.05)] sm:flex-row sm:items-center">
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="font-display text-base font-bold text-slate-900">
                          Generate CV ATS baru dari Profil Keriva Anda
                        </h3>
                        <span className="rounded-md bg-blue-50 px-2 py-0.5 text-[11px] font-semibold text-blue-600">
                          AI CV Agent
                        </span>
                      </div>
                      <p className="mt-1 text-xs leading-relaxed text-slate-500 sm:text-sm">
                        Otomatis susun dan sesuaikan CV berstandar ATS
                        berdasarkan posisi serta perusahaan yang ingin kamu
                        lamar.
                      </p>
                    </div>

                    <Link
                      href="/buat-cv"
                      className="inline-flex shrink-0 items-center gap-2.5 rounded-xl bg-blue-600 px-5 py-2.5 text-xs font-semibold text-white shadow-sm shadow-blue-600/20 transition-colors hover:bg-blue-700 sm:text-sm"
                    >
                      <svg
                        viewBox="0 0 24 24"
                        fill="none"
                        className="h-4 w-4"
                        aria-hidden="true"
                      >
                        <path
                          d="M13 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7"
                          stroke="currentColor"
                          strokeWidth="1.9"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                        <path
                          d="M9 12h5M9 16h3"
                          stroke="currentColor"
                          strokeWidth="1.9"
                          strokeLinecap="round"
                        />
                        <path
                          d="M18.5 2.5l.85 2.15 2.15.85-2.15.85-.85 2.15-.85-2.15-2.15-.85 2.15-.85.85-2.15z"
                          fill="currentColor"
                        />
                      </svg>
                      <span>Generate CV ATS</span>
                    </Link>
                  </div>
                </section>

                {/* Bagian Referensi */}
                <section>
                  <div className="flex items-center justify-between">
                    <h2 className="font-display text-xl font-bold text-slate-900">
                      Referensi
                    </h2>
                    <button
                      type="button"
                      onClick={() => setModal({ kind: "reference" })}
                      className="cursor-pointer text-sm font-semibold text-blue-600 hover:underline"
                    >
                      + Tambah
                    </button>
                  </div>
                  <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-500">
                    Lamaranmu akan lebih kuat dengan referensi. Tambahkan
                    referensi ke profilmu, lalu sertakan saat kamu melamar agar
                    perusahaan lebih yakin dengan keahlian dan pengalamanmu.
                  </p>

                  <div className="mt-4 space-y-3">
                    {profile.references.length === 0 ? (
                      <EmptyState text="Belum ada pemberi referensi." />
                    ) : (
                      profile.references.map((ref) => (
                        <div
                          key={ref.id}
                          className="flex items-start justify-between gap-4 rounded-2xl border border-slate-200/80 bg-white p-5"
                        >
                          <div>
                            <h3 className="font-display text-base font-bold text-slate-900">
                              {ref.name}
                            </h3>
                            {(ref.title || ref.company) && (
                              <p className="mt-0.5 text-sm text-slate-600">
                                {[ref.title, ref.company]
                                  .filter(Boolean)
                                  .join(" · ")}
                              </p>
                            )}
                            <div className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-400">
                              {ref.email && <span>{ref.email}</span>}
                              {ref.phone && <span>{ref.phone}</span>}
                              {ref.relationship && <span>{ref.relationship}</span>}
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() =>
                              setModal({ kind: "reference", item: ref })
                            }
                            aria-label={`Edit ${ref.name}`}
                            className="shrink-0 cursor-pointer text-slate-400 hover:text-blue-600"
                          >
                            <PencilIcon />
                          </button>
                        </div>
                      ))
                    )}
                  </div>
                </section>
              </div>
            ) : activeTab === "lamaran" ? (
              <MyApplicationsView compact />
            ) : (
              // Tab Visibilitas
              <section className="space-y-6">
                <h2 className="font-display text-xl font-bold text-slate-900">
                  Visibilitas profil
                </h2>

                <div className="rounded-2xl border border-slate-200/80 bg-white p-6">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <h3 className="font-display text-sm font-bold text-slate-900">
                        Status profil
                      </h3>
                      <p className="mt-1 text-sm text-slate-500">
                        Profilmu saat ini berstatus{" "}
                        <strong className="text-slate-900">
                          {profile.isPublic ? "Publik" : "Privat"}
                        </strong>
                        .
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={handleToggleVisibility}
                      className="shrink-0 cursor-pointer rounded-full bg-blue-600 px-5 py-2.5 text-xs font-semibold text-white shadow-sm shadow-blue-600/20 transition-colors hover:bg-blue-700"
                    >
                      Jadikan {profile.isPublic ? "Privat" : "Publik"}
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div className="rounded-2xl border border-slate-200/80 bg-white p-6">
                    <p className="font-display text-2xl font-bold text-slate-900">
                      {profile.searchAppearances}
                    </p>
                    <p className="mt-0.5 text-xs text-slate-500">
                      Penampilan di pencarian
                    </p>
                  </div>
                  <div className="rounded-2xl border border-slate-200/80 bg-white p-6">
                    <p className="font-display text-2xl font-bold text-slate-900">
                      {profile.profileViews}
                    </p>
                    <p className="mt-0.5 text-xs text-slate-500">
                      Tampilan profil
                    </p>
                  </div>
                </div>
              </section>
            )}
          </div>

          {/* Kolom Kanan: Sidebar (hanya di tab Profil) */}
          {activeTab === "profil" && (
            <aside className="space-y-5 lg:col-span-4">
              {/* Aktivitas Profil */}
              <div className="rounded-2xl border border-slate-200/80 bg-white p-5">
                <div className="flex items-center justify-between">
                  <h3 className="font-display text-sm font-bold text-slate-900">
                    Aktivitas profil
                  </h3>
                  <span className="text-slate-400">→</span>
                </div>
                <div className="mt-4 grid grid-cols-2 gap-4">
                  <div>
                    <p className="font-display text-2xl font-bold text-slate-900">
                      {profile.searchAppearances}
                    </p>
                    <p className="mt-0.5 text-xs text-slate-500">
                      Penampilan di pencarian
                    </p>
                  </div>
                  <div>
                    <p className="font-display text-2xl font-bold text-slate-900">
                      {profile.profileViews}
                    </p>
                    <p className="mt-0.5 text-xs text-slate-500">
                      Tampilan profil
                    </p>
                  </div>
                </div>
              </div>

              {/* Visibilitas Profil */}
              <div className="rounded-2xl border border-slate-200/80 bg-white p-5">
                <div className="flex items-center justify-between">
                  <h3 className="font-display text-sm font-bold text-slate-900">
                    Visibilitas profil
                  </h3>
                  <button
                    type="button"
                    onClick={handleToggleVisibility}
                    className="cursor-pointer text-xs font-semibold text-blue-600 hover:underline"
                  >
                    Ubah
                  </button>
                </div>
                <p className="mt-2 text-xs text-slate-500">
                  Profilmu berstatus{" "}
                  <strong className="text-slate-900">
                    {profile.isPublic ? "Publik" : "Privat"}
                  </strong>
                </p>
              </div>

              {/* Kekuatan Profil & AI CV Agent */}
              <div className="rounded-2xl border border-blue-100 bg-white p-5 shadow-[0_8px_24px_rgba(37,99,235,0.05)]">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex-1">
                    <h3 className="font-display text-sm font-bold text-slate-900">
                      Kekuatan profil
                    </h3>
                    <p className="mt-0.5 text-xs font-semibold text-blue-600">
                      {completeness}% Lengkap
                    </p>
                    <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-blue-100">
                      <div
                        className="h-full rounded-full bg-blue-600 transition-all"
                        style={{ width: `${completeness}%` }}
                      />
                    </div>
                  </div>
                  <Image
                    src="/AssetLogoProfile.png"
                    alt="Kekuatan profil Keriva"
                    width={48}
                    height={48}
                    className="h-12 w-12 shrink-0 object-contain"
                  />
                </div>

                <p className="mt-3 text-xs leading-relaxed text-slate-500">
                  Lengkapi proyek dan sertifikasi agar AI Talent Matching lebih
                  mudah merekomendasikanmu ke industri.
                </p>

                <Link
                  href="/cari-lowongan"
                  className="mt-4 flex w-full items-center justify-center rounded-full bg-blue-600 px-4 py-2.5 text-xs font-semibold text-white shadow-sm shadow-blue-600/20 transition-colors hover:bg-blue-700"
                >
                  Cari Lowongan yang Cocok
                </Link>
              </div>
            </aside>
          )}
        </div>
      </main>

      <Footer />

      {modalNode}
      {viewCert && viewCert.fileUrl && (
        <CertificateViewer cert={viewCert} onClose={() => setViewCert(null)} />
      )}
      {completeness < 80 && !reminderDismissed && (
        <ProfileReminderModal
          completeness={completeness}
          onClose={() => setReminderDismissed(true)}
        />
      )}
    </div>
  );
}

function EmptyState({ text }: { text: string }) {
  return (
    <div className="rounded-2xl border border-dashed border-slate-200 bg-white p-6 text-center text-xs text-slate-500 sm:col-span-2">
      {text}
    </div>
  );
}

/** Ambil maksimal dua huruf awal dari nama untuk ditampilkan pada avatar. */
function initials(name: string) {
  return (
    name
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() ?? "")
      .join("") || "K"
  );
}

function PencilIcon() {
  return (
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
  );
}
