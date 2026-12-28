import { useSyncExternalStore } from "react";
import type { EducationItem } from "@/components/EducationManager";

/**
 * BACKEND INTEGRATION CONTRACT (Keriva Unified Profile <-> CV ATS Store)
 * ----------------------------------------------------------------------
 * Currently backed by localStorage for frontend-only prototyping.
 * When implementing the backend:
 * 1. Replace `getProfileSnapshot` / `persistProfile` with authenticated API calls
 *    (e.g., `GET /api/profile` and `PATCH /api/profile` or granular endpoints).
 * 2. Both `/profil` and `/buat-cv` MUST read/write the SAME user profile record
 *    so any edits or additions made during the step-by-step CV ATS wizard
 *    automatically persist to the user's profile (single source of truth).
 * 3. On the final step of `/buat-cv` ("Selesai"), call `POST /api/cv/generate-ats`
 *    with `{ profile, targetRole, targetCompany }` to generate an ATS-optimized
 *    PDF/DOCX and append it to `profile.documents`.
 */

export type PersonalInfo = {
  fullName: string;
  headline: string;
  phone: string;
  location: string;
  email: string;
  profileSlug: string;
};

export type CareerItem = {
  id: string;
  role: string;
  company: string;
  period: string;
  description: string;
};

export type LicenseItem = {
  id: string;
  title: string;
  issuer: string;
  year: string;
  image: string;
};

export type LanguageItem = {
  name: string;
  level: string;
};

export type CvDocumentItem = {
  id: string;
  fileName: string;
  uploadedAt: string;
  isDefault: boolean;
  isAts?: boolean;
  targetRole?: string;
  targetCompany?: string;
};

export type ProfileData = {
  personal: PersonalInfo;
  summary: string;
  careers: CareerItem[];
  licenses: LicenseItem[];
  skills: string[];
  languages: LanguageItem[];
  documents: CvDocumentItem[];
};

const PROFILE_STORAGE_KEY = "keriva_unified_profile_v1";
const PROFILE_EVENT = "keriva-profile-updated";

export const DEFAULT_PROFILE_DATA: ProfileData = {
  personal: {
    fullName: "Radhiyya Akbar",
    headline: "Website Developer & Cloud Enthusiast",
    phone: "+6285738804915",
    location: "Sidoarjo, Jawa Timur",
    email: "raaakb87@gmail.com",
    profileSlug: "keriva.id/profil/radhiyya-akbar",
  },
  summary:
    "Lulusan Informatika dengan pengalaman membangun aplikasi web full-stack, infrastruktur cloud, dan otomasi DevOps. Antusias mengembangkan solusi digital yang scalable dan mudah digunakan.",
  careers: [
    {
      id: "c1",
      role: "Website Developer",
      company: "Elevra",
      period: "Feb 2025 – Des 2026 (1 tahun 11 bulan)",
      description:
        "Mengembangkan aplikasi web modern menggunakan Next.js, TypeScript, dan integrasi REST API.",
    },
  ],
  licenses: [
    {
      id: "l1",
      title: "AWS Certified Cloud Practitioner",
      issuer: "Amazon Web Services",
      year: "2025",
      image: "/SertifikatDummy.jpg",
    },
  ],
  skills: [
    "Cyber Security Analysis",
    "DevOps",
    "Pengembangan Cloud",
    "Pengembangan Web Full Stack",
    "Pemrograman Web",
    "Next.js & TypeScript",
  ],
  languages: [
    { name: "Bahasa Indonesia", level: "Bahasa Ibu" },
    { name: "Bahasa Inggris", level: "Profesional" },
  ],
  documents: [
    {
      id: "doc-1",
      fileName: "Radhiyya_Akbar_CV_ATS.pdf",
      uploadedAt: "Ditambahkan sekitar 16 jam yang lalu",
      isDefault: true,
      isAts: true,
    },
  ],
};

let cachedRaw: string | null = null;
let cachedProfile: ProfileData = DEFAULT_PROFILE_DATA;

function subscribeProfile(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener(PROFILE_EVENT, callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(PROFILE_EVENT, callback);
  };
}

function getProfileSnapshot(): ProfileData {
  try {
    const raw = window.localStorage.getItem(PROFILE_STORAGE_KEY);
    if (raw === cachedRaw) return cachedProfile;
    cachedRaw = raw;
    if (!raw) {
      cachedProfile = DEFAULT_PROFILE_DATA;
      return cachedProfile;
    }
    const parsed = JSON.parse(raw) as Partial<ProfileData>;
    cachedProfile = {
      ...DEFAULT_PROFILE_DATA,
      ...parsed,
      personal: {
        ...DEFAULT_PROFILE_DATA.personal,
        ...(parsed.personal ?? {}),
      },
    };
    return cachedProfile;
  } catch {
    return DEFAULT_PROFILE_DATA;
  }
}

function getServerProfileSnapshot(): ProfileData {
  return DEFAULT_PROFILE_DATA;
}

export function updateProfileStore(
  updater: (prev: ProfileData) => ProfileData
) {
  const current =
    typeof window !== "undefined" ? getProfileSnapshot() : DEFAULT_PROFILE_DATA;
  const next = updater(current);
  try {
    const raw = JSON.stringify(next);
    cachedRaw = raw;
    cachedProfile = next;
    window.localStorage.setItem(PROFILE_STORAGE_KEY, raw);
    window.dispatchEvent(new Event(PROFILE_EVENT));
  } catch {
    // Ignore storage quota errors
  }
}

export function useProfileStore() {
  const profile = useSyncExternalStore(
    subscribeProfile,
    getProfileSnapshot,
    getServerProfileSnapshot
  );

  return {
    profile,
    updateProfile: updateProfileStore,
  };
}

export type { EducationItem };
