import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { deleteFromS3 } from "@/lib/s3";

/** Daftar resource profil yang bisa ditambah/ubah/hapus lewat API. */
export const RESOURCE_KEYS = [
  "careers",
  "educations",
  "certifications",
  "skills",
  "languages",
  "projects",
  "references",
] as const;

export type ResourceKey = (typeof RESOURCE_KEYS)[number];

export function isResourceKey(value: string): value is ResourceKey {
  return (RESOURCE_KEYS as readonly string[]).includes(value);
}

/** Error input yang tidak valid (dipakai untuk balasan 400). */
export class ProfileInputError extends Error {}

type Input = Record<string, unknown>;

function str(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

function optStr(value: unknown): string | null {
  const trimmed = str(value);
  return trimmed.length > 0 ? trimmed : null;
}

/** Include standar: seluruh relasi profil, terurut. */
export const profileInclude = {
  careers: { orderBy: { sortOrder: "asc" } },
  educations: { orderBy: { sortOrder: "asc" } },
  certifications: { orderBy: { sortOrder: "asc" } },
  skills: { orderBy: { sortOrder: "asc" } },
  languages: { orderBy: { name: "asc" } },
  projects: { orderBy: { sortOrder: "asc" } },
  references: { orderBy: { createdAt: "asc" } },
} as const;

export type ProfileWithRelations = Prisma.ProfileGetPayload<{
  include: typeof profileInclude;
}>;

/** Ubah record Prisma menjadi bentuk yang dipakai frontend. */
export function serializeProfile(
  user: { name: string; email: string },
  profile: ProfileWithRelations
) {
  return {
    personal: {
      fullName: user.name,
      headline: profile.headline ?? "",
      phone: profile.phone ?? "",
      location: profile.location ?? "",
      email: user.email,
      profileSlug: profile.profileSlug ?? "",
      avatarUrl: profile.avatarUrl ?? "",
      bannerUrl: profile.bannerUrl ?? "",
    },
    summary: profile.summary ?? "",
    isPublic: profile.isPublic,
    searchAppearances: profile.searchAppearances,
    profileViews: profile.profileViews,
    preferences: {
      availability: profile.availability ?? "",
      desiredRole: profile.desiredRole ?? "",
      jobType: profile.jobType ?? "",
      expectedLocation: profile.expectedLocation ?? "",
      workRights: profile.workRights ?? "",
      expectedSalary: profile.expectedSalary ?? "",
    },
    careers: profile.careers.map((item) => ({
      id: item.id,
      role: item.role,
      company: item.company,
      period: item.period ?? "",
      description: item.description ?? "",
    })),
    educations: profile.educations.map((item) => ({
      id: item.id,
      degree: item.degree ?? "",
      major: item.major ?? "",
      institution: item.institution,
      year: item.year ?? "",
    })),
    certifications: profile.certifications.map((item) => ({
      id: item.id,
      title: item.title,
      issuer: item.issuer ?? "",
      year: item.year ?? "",
      credentialUrl: item.credentialUrl ?? "",
      fileUrl: item.fileUrl ?? "",
      fileName: item.fileName ?? "",
      fileType: item.fileType ?? "",
      fileSize: item.fileSize,
    })),
    skills: profile.skills.map((item) => ({ id: item.id, name: item.name })),
    languages: profile.languages.map((item) => ({
      id: item.id,
      name: item.name,
      level: item.level ?? "",
    })),
    projects: profile.projects.map((item) => ({
      id: item.id,
      title: item.title,
      stack: item.stack ?? "",
      summary: item.summary ?? "",
      url: item.url ?? "",
    })),
    references: profile.references.map((item) => ({
      id: item.id,
      name: item.name,
      title: item.title ?? "",
      company: item.company ?? "",
      email: item.email ?? "",
      phone: item.phone ?? "",
      relationship: item.relationship ?? "",
    })),
    cv: {
      url: profile.cvUrl ?? "",
      fileName: profile.cvFileName ?? "",
      generatedAt: profile.cvGeneratedAt
        ? profile.cvGeneratedAt.toISOString()
        : "",
    },
  };
}

export type SerializedProfile = ReturnType<typeof serializeProfile>;

/** Muat profil user (dibuat otomatis bila belum ada) dalam bentuk siap kirim. */
export async function loadSerializedProfile(userId: string) {
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) return null;

  const profile = await prisma.profile.upsert({
    where: { userId },
    create: { userId },
    update: {},
    include: profileInclude,
  });

  return serializeProfile(user, profile);
}

/** Tambah satu item relasi profil. */
export async function createItem(
  resource: ResourceKey,
  profileId: string,
  input: Input
) {
  switch (resource) {
    case "careers": {
      const role = str(input.role);
      const company = str(input.company);
      if (!role || !company) {
        throw new ProfileInputError("Posisi dan perusahaan wajib diisi.");
      }
      return prisma.career.create({
        data: {
          profileId,
          role,
          company,
          period: optStr(input.period),
          description: optStr(input.description),
        },
      });
    }
    case "educations": {
      const institution = str(input.institution);
      if (!institution) {
        throw new ProfileInputError("Nama institusi wajib diisi.");
      }
      return prisma.education.create({
        data: {
          profileId,
          institution,
          degree: optStr(input.degree),
          major: optStr(input.major),
          year: optStr(input.year),
        },
      });
    }
    case "certifications": {
      const title = str(input.title);
      if (!title) {
        throw new ProfileInputError("Nama sertifikasi wajib diisi.");
      }
      const owner = await prisma.profile.findUnique({
        where: { id: profileId },
        select: { userId: true },
      });
      return prisma.certification.create({
        data: {
          profileId,
          userId: owner?.userId ?? null,
          title,
          issuer: optStr(input.issuer),
          year: optStr(input.year),
          credentialUrl: optStr(input.credentialUrl),
        },
      });
    }
    case "skills": {
      const name = str(input.name);
      if (!name) {
        throw new ProfileInputError("Nama keahlian wajib diisi.");
      }
      return prisma.skill.create({ data: { profileId, name } });
    }
    case "languages": {
      const name = str(input.name);
      if (!name) {
        throw new ProfileInputError("Nama bahasa wajib diisi.");
      }
      return prisma.language.create({
        data: { profileId, name, level: optStr(input.level) },
      });
    }
    case "projects": {
      const title = str(input.title);
      if (!title) {
        throw new ProfileInputError("Judul proyek wajib diisi.");
      }
      return prisma.project.create({
        data: {
          profileId,
          title,
          stack: optStr(input.stack),
          summary: optStr(input.summary),
          url: optStr(input.url),
        },
      });
    }
    case "references": {
      const name = str(input.name);
      if (!name) {
        throw new ProfileInputError("Nama pemberi referensi wajib diisi.");
      }
      return prisma.reference.create({
        data: {
          profileId,
          name,
          title: optStr(input.title),
          company: optStr(input.company),
          email: optStr(input.email),
          phone: optStr(input.phone),
          relationship: optStr(input.relationship),
        },
      });
    }
  }
}

/** Ubah satu item relasi profil (hanya milik profil terkait). */
export async function updateItem(
  resource: ResourceKey,
  id: string,
  profileId: string,
  input: Input
): Promise<number> {
  switch (resource) {
    case "careers": {
      const data: Prisma.CareerUpdateManyMutationInput = {};
      if ("role" in input) data.role = str(input.role);
      if ("company" in input) data.company = str(input.company);
      if ("period" in input) data.period = optStr(input.period);
      if ("description" in input) data.description = optStr(input.description);
      const result = await prisma.career.updateMany({
        where: { id, profileId },
        data,
      });
      return result.count;
    }
    case "educations": {
      const data: Prisma.EducationUpdateManyMutationInput = {};
      if ("institution" in input) data.institution = str(input.institution);
      if ("degree" in input) data.degree = optStr(input.degree);
      if ("major" in input) data.major = optStr(input.major);
      if ("year" in input) data.year = optStr(input.year);
      const result = await prisma.education.updateMany({
        where: { id, profileId },
        data,
      });
      return result.count;
    }
    case "certifications": {
      const data: Prisma.CertificationUpdateManyMutationInput = {};
      if ("title" in input) data.title = str(input.title);
      if ("issuer" in input) data.issuer = optStr(input.issuer);
      if ("year" in input) data.year = optStr(input.year);
      if ("credentialUrl" in input) data.credentialUrl = optStr(input.credentialUrl);
      const result = await prisma.certification.updateMany({
        where: { id, profileId },
        data,
      });
      return result.count;
    }
    case "skills": {
      const data: Prisma.SkillUpdateManyMutationInput = {};
      if ("name" in input) data.name = str(input.name);
      const result = await prisma.skill.updateMany({
        where: { id, profileId },
        data,
      });
      return result.count;
    }
    case "languages": {
      const data: Prisma.LanguageUpdateManyMutationInput = {};
      if ("name" in input) data.name = str(input.name);
      if ("level" in input) data.level = optStr(input.level);
      const result = await prisma.language.updateMany({
        where: { id, profileId },
        data,
      });
      return result.count;
    }
    case "projects": {
      const data: Prisma.ProjectUpdateManyMutationInput = {};
      if ("title" in input) data.title = str(input.title);
      if ("stack" in input) data.stack = optStr(input.stack);
      if ("summary" in input) data.summary = optStr(input.summary);
      if ("url" in input) data.url = optStr(input.url);
      const result = await prisma.project.updateMany({
        where: { id, profileId },
        data,
      });
      return result.count;
    }
    case "references": {
      const data: Prisma.ReferenceUpdateManyMutationInput = {};
      if ("name" in input) data.name = str(input.name);
      if ("title" in input) data.title = optStr(input.title);
      if ("company" in input) data.company = optStr(input.company);
      if ("email" in input) data.email = optStr(input.email);
      if ("phone" in input) data.phone = optStr(input.phone);
      if ("relationship" in input) data.relationship = optStr(input.relationship);
      const result = await prisma.reference.updateMany({
        where: { id, profileId },
        data,
      });
      return result.count;
    }
  }
}

/** Hapus satu item relasi profil (hanya milik profil terkait). */
export async function deleteItem(
  resource: ResourceKey,
  id: string,
  profileId: string
): Promise<number> {
  switch (resource) {
    case "careers":
      return (await prisma.career.deleteMany({ where: { id, profileId } })).count;
    case "educations":
      return (await prisma.education.deleteMany({ where: { id, profileId } }))
        .count;
    case "certifications": {
      const existing = await prisma.certification.findFirst({
        where: { id, profileId },
        select: { fileKey: true },
      });
      const count = (
        await prisma.certification.deleteMany({ where: { id, profileId } })
      ).count;
      if (count > 0 && existing?.fileKey) {
        await deleteFromS3(existing.fileKey).catch(() => undefined);
      }
      return count;
    }
    case "skills":
      return (await prisma.skill.deleteMany({ where: { id, profileId } })).count;
    case "languages":
      return (await prisma.language.deleteMany({ where: { id, profileId } }))
        .count;
    case "projects":
      return (await prisma.project.deleteMany({ where: { id, profileId } }))
        .count;
    case "references":
      return (await prisma.reference.deleteMany({ where: { id, profileId } }))
        .count;
  }
}
