import { prisma } from "@/lib/prisma";
import {
  profileInclude,
  type ProfileWithRelations,
} from "@/lib/profileResources";

/** Bentuk profil publik yang dipakai halaman /cari-profil dan detailnya. */
export type PublicProfileDetail = {
  id: string;
  name: string;
  headline: string;
  location: string;
  email: string;
  avatarUrl: string;
  skills: string[];
  experience: string;
  availability: string;
  verified?: boolean;
  highlight?: string;
  summary: string;
  careers: Array<{
    role: string;
    company: string;
    period: string;
    description: string;
  }>;
  educations: Array<{
    degree: string;
    major: string;
    institution: string;
    year: string;
  }>;
  certifications: Array<{
    title: string;
    issuer: string;
    year: string;
    image?: string;
  }>;
  languages: Array<{
    name: string;
    level: string;
  }>;
  projects: Array<{
    title: string;
    stack: string;
    summary: string;
  }>;
};

type TalentUser = { id: string; name: string; email: string };

/** Skor kelengkapan profil (0-100), mengikuti kriteria halaman /profil. */
function computeCompleteness(user: TalentUser, profile: ProfileWithRelations) {
  const checks = [
    user.name,
    profile.headline,
    profile.phone,
    profile.location,
    profile.summary,
    profile.educations.length > 0,
    profile.careers.length > 0,
    profile.certifications.length > 0,
    profile.skills.length > 0,
    profile.languages.length > 0,
    profile.projects.length > 0,
  ];
  return Math.round((checks.filter(Boolean).length / checks.length) * 100);
}

/** Perkiraan lama pengalaman dari tahun awal pada riwayat karier. */
function deriveExperience(profile: ProfileWithRelations): string {
  const years: number[] = [];
  for (const career of profile.careers) {
    const found = (career.period ?? "").match(/(19|20)\d{2}/g);
    if (found) for (const year of found) years.push(Number(year));
  }
  if (years.length === 0) return "";
  const totalYears = new Date().getFullYear() - Math.min(...years);
  return totalYears > 0 ? `${totalYears} thn exp` : "";
}

/** Ubah record Prisma menjadi profil publik siap tampil. */
function toDetail(
  user: TalentUser,
  profile: ProfileWithRelations,
  completeness: number
): PublicProfileDetail {
  return {
    id: profile.id,
    name: user.name,
    headline:
      profile.headline?.trim() || profile.desiredRole?.trim() || "Talenta Keriva",
    location: profile.location?.trim() || "Indonesia",
    email: user.email,
    avatarUrl: profile.avatarUrl ?? "",
    skills: profile.skills.map((skill) => skill.name),
    experience: deriveExperience(profile),
    availability: profile.availability?.trim() || "Available for work",
    verified: completeness >= 60,
    highlight: completeness >= 90 ? "Profil Paling Lengkap" : undefined,
    summary: profile.summary?.trim() || "Belum ada ringkasan profil.",
    careers: profile.careers.map((career) => ({
      role: career.role,
      company: career.company,
      period: career.period ?? "",
      description: career.description ?? "",
    })),
    educations: profile.educations.map((education) => ({
      degree: education.degree ?? "",
      major: education.major ?? "",
      institution: education.institution,
      year: education.year ?? "",
    })),
    certifications: profile.certifications.map((cert) => ({
      title: cert.title,
      issuer: cert.issuer ?? "",
      year: cert.year ?? "",
      image: cert.fileUrl ?? undefined,
    })),
    languages: profile.languages.map((language) => ({
      name: language.name,
      level: language.level ?? "",
    })),
    projects: profile.projects.map((project) => ({
      title: project.title,
      stack: project.stack ?? "",
      summary: project.summary ?? "",
    })),
  };
}

/**
 * Daftar profil talenta yang publik, diurutkan dari kelengkapan tertinggi,
 * lalu jumlah proyek + sertifikasi, lalu yang terbaru diperbarui.
 */
export async function getPublicProfiles(): Promise<PublicProfileDetail[]> {
  const users = await prisma.user.findMany({
    where: { role: "TALENT", profile: { isPublic: true } },
    select: {
      id: true,
      name: true,
      email: true,
      profile: { include: profileInclude },
    },
  });

  const items = users
    .filter((user) => user.profile !== null)
    .map((user) => {
      const profile = user.profile as ProfileWithRelations;
      const completeness = computeCompleteness(user, profile);
      return {
        completeness,
        richness:
          profile.projects.length + profile.certifications.length,
        updatedAt: profile.updatedAt.getTime(),
        detail: toDetail(user, profile, completeness),
      };
    });

  items.sort((a, b) => {
    if (b.completeness !== a.completeness) return b.completeness - a.completeness;
    if (b.richness !== a.richness) return b.richness - a.richness;
    return b.updatedAt - a.updatedAt;
  });

  return items.map((item) => item.detail);
}

/** Satu profil publik berdasarkan id profil; null bila tidak ada/tidak publik. */
export async function getPublicProfileById(
  id: string
): Promise<PublicProfileDetail | null> {
  const profile = await prisma.profile.findFirst({
    where: { id, isPublic: true, user: { role: "TALENT" } },
    include: {
      ...profileInclude,
      user: { select: { id: true, name: true, email: true } },
    },
  });
  if (!profile) return null;

  const { user, ...rest } = profile;
  const relations = rest as ProfileWithRelations;
  const completeness = computeCompleteness(user, relations);
  return toDetail(user, relations, completeness);
}
