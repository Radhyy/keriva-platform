"use client";

import { useCallback, useEffect, useState } from "react";

/**
 * Store profil yang terhubung ke backend (GET/PATCH /api/profile dan
 * POST/PATCH/DELETE /api/profile/[resource]/[id]).
 * Sumber data tunggal untuk halaman /profil dan /buat-cv.
 */

export type PersonalInfo = {
  fullName: string;
  headline: string;
  phone: string;
  location: string;
  email: string;
  profileSlug: string;
  avatarUrl: string;
  bannerUrl: string;
};

export type CareerItem = {
  id: string;
  role: string;
  company: string;
  period: string;
  description: string;
};

export type EducationItem = {
  id: string;
  degree: string;
  major: string;
  institution: string;
  year: string;
};

export type CertificationItem = {
  id: string;
  title: string;
  issuer: string;
  year: string;
  credentialUrl: string;
  fileUrl: string;
  fileName: string;
  fileType: string;
  fileSize: number | null;
};

export type SkillItem = {
  id: string;
  name: string;
};

export type LanguageItem = {
  id: string;
  name: string;
  level: string;
};

export type ProjectItem = {
  id: string;
  title: string;
  stack: string;
  summary: string;
  url: string;
};

export type ReferenceItem = {
  id: string;
  name: string;
  title: string;
  company: string;
  email: string;
  phone: string;
  relationship: string;
};

export type Preferences = {
  availability: string;
  desiredRole: string;
  jobType: string;
  expectedLocation: string;
  workRights: string;
  expectedSalary: string;
};

export type CvInfo = {
  url: string;
  fileName: string;
  generatedAt: string;
};

/** Isi CV yang sudah disesuaikan AI dengan posisi tujuan. */
export type CvTailored = {
  summary: string;
  skills: string[];
  certifications: CertificationItem[];
  projects: ProjectItem[];
};

export type ProfileData = {
  personal: PersonalInfo;
  summary: string;
  isPublic: boolean;
  searchAppearances: number;
  profileViews: number;
  preferences: Preferences;
  careers: CareerItem[];
  educations: EducationItem[];
  certifications: CertificationItem[];
  skills: SkillItem[];
  languages: LanguageItem[];
  projects: ProjectItem[];
  references: ReferenceItem[];
  cv: CvInfo;
};

export type ProfileResource =
  | "careers"
  | "educations"
  | "certifications"
  | "skills"
  | "languages"
  | "projects"
  | "references";

export type ProfileStatus =
  | "loading"
  | "authenticated"
  | "unauthenticated"
  | "error";

export type ProfileUpdateInput = {
  fullName?: string;
  headline?: string;
  phone?: string;
  location?: string;
  profileSlug?: string;
  summary?: string;
  isPublic?: boolean;
  preferences?: Partial<Preferences>;
};

type ApiResult = {
  profile?: ProfileData;
  error?: string;
  status: number;
};

async function request(url: string, init?: RequestInit): Promise<ApiResult> {
  try {
    const response = await fetch(url, {
      ...init,
      cache: "no-store",
      headers: init?.body ? { "Content-Type": "application/json" } : undefined,
    });
    const data = (await response.json().catch(() => null)) as {
      profile?: ProfileData;
      error?: string;
    } | null;
    return {
      profile: data?.profile,
      error: data?.error,
      status: response.status,
    };
  } catch {
    return { status: 0, error: "Tidak dapat terhubung ke server." };
  }
}

export function useProfileStore() {
  const [profile, setProfile] = useState<ProfileData | null>(null);
  const [status, setStatus] = useState<ProfileStatus>("loading");

  const applyInitial = useCallback((result: ApiResult) => {
    if (result.status === 401) {
      setProfile(null);
      setStatus("unauthenticated");
      return;
    }
    if (result.profile) {
      setProfile(result.profile);
      setStatus("authenticated");
      return;
    }
    setStatus("error");
  }, []);

  const reload = useCallback(async () => {
    applyInitial(await request("/api/profile"));
  }, [applyInitial]);

  useEffect(() => {
    // Pemuatan awal: setState dipanggil di dalam callback `.then`.
    void request("/api/profile").then(applyInitial);
  }, [applyInitial]);

  /** Simpan respons: kembalikan pesan error, atau null jika berhasil. */
  const applyResult = useCallback((result: ApiResult): string | null => {
    if (result.profile) {
      setProfile(result.profile);
      return null;
    }
    return result.error ?? "Gagal menyimpan perubahan.";
  }, []);

  const updateProfile = useCallback(
    async (input: ProfileUpdateInput): Promise<string | null> => {
      const result = await request("/api/profile", {
        method: "PATCH",
        body: JSON.stringify(input),
      });
      return applyResult(result);
    },
    [applyResult]
  );

  const createItem = useCallback(
    async (
      resource: ProfileResource,
      values: Record<string, string>
    ): Promise<string | null> => {
      const result = await request(`/api/profile/${resource}`, {
        method: "POST",
        body: JSON.stringify(values),
      });
      return applyResult(result);
    },
    [applyResult]
  );

  const updateItem = useCallback(
    async (
      resource: ProfileResource,
      id: string,
      values: Record<string, string>
    ): Promise<string | null> => {
      const result = await request(`/api/profile/${resource}/${id}`, {
        method: "PATCH",
        body: JSON.stringify(values),
      });
      return applyResult(result);
    },
    [applyResult]
  );

  /** Simpan sertifikasi (tambah/ubah) beserta berkas opsional ke S3. */
  const saveCertification = useCallback(
    async (
      id: string | null,
      values: Record<string, string>,
      file: File | null,
      removeFile: boolean
    ): Promise<string | null> => {
      const formData = new FormData();
      if (id) formData.append("id", id);
      for (const key of ["title", "issuer", "year", "credentialUrl"]) {
        formData.append(key, values[key] ?? "");
      }
      if (file) formData.append("file", file);
      if (removeFile) formData.append("removeFile", "1");

      try {
        const response = await fetch("/api/profile/certificate", {
          method: "POST",
          body: formData,
        });
        const data = (await response.json().catch(() => null)) as {
          profile?: ProfileData;
          error?: string;
        } | null;
        return applyResult({
          profile: data?.profile,
          error: data?.error,
          status: response.status,
        });
      } catch {
        return "Tidak dapat terhubung ke server.";
      }
    },
    [applyResult]
  );

  /** Buat CV ATS di backend (disiapkan AI), unggah ke S3, simpan di profil. */
  const generateAtsCv = useCallback(
    async (input: {
      targetRole: string;
      targetCompany?: string;
    }): Promise<{
      error: string | null;
      fileName: string | null;
      tailored: CvTailored | null;
    }> => {
      try {
        const response = await fetch("/api/profile/cv", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            targetRole: input.targetRole,
            targetCompany: input.targetCompany ?? "",
          }),
        });
        const data = (await response.json().catch(() => null)) as {
          profile?: ProfileData;
          cvFileName?: string;
          tailored?: CvTailored | null;
          error?: string;
        } | null;
        const message = applyResult({
          profile: data?.profile,
          error: data?.error,
          status: response.status,
        });
        if (message) return { error: message, fileName: null, tailored: null };
        return {
          error: null,
          fileName: data?.cvFileName ?? data?.profile?.cv.fileName ?? null,
          tailored: data?.tailored ?? null,
        };
      } catch {
        return {
          error: "Tidak dapat terhubung ke server.",
          fileName: null,
          tailored: null,
        };
      }
    },
    [applyResult]
  );

  const deleteItem = useCallback(
    async (resource: ProfileResource, id: string): Promise<string | null> => {
      const result = await request(`/api/profile/${resource}/${id}`, {
        method: "DELETE",
      });
      return applyResult(result);
    },
    [applyResult]
  );

  return {
    profile,
    status,
    reload,
    updateProfile,
    createItem,
    updateItem,
    saveCertification,
    generateAtsCv,
    deleteItem,
  };
}
