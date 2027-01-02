import { prisma } from "@/lib/prisma";
import { formatSalary } from "@/lib/jobFormat";

/** Label pill untuk menampilkan seluruh sektor. */
export const ALL_SECTORS = "Semua Sektor";

/** Satu kartu perusahaan pada direktori /cari-industri. */
export type IndustryCompanyListItem = {
  id: string;
  name: string;
  industry: string | null;
  logoUrl: string | null;
  location: string | null;
  companySize: string | null;
  foundedYear: string | null;
  verified: boolean;
  openJobs: number;
  tagline: string | null;
  highlights: string[];
};

/** Ringkasan per sektor (dipakai pill filter & kartu "Sektor Populer"). */
export type IndustrySectorSummary = {
  sector: string;
  companiesCount: number;
  openJobsCount: number;
};

/** Ringkasan lowongan pada halaman detail industri. */
export type IndustryJobPreview = {
  id: string;
  title: string;
  location: string;
  workplaceOption: string | null;
  workType: string | null;
  salary: string;
};

export type IndustryCultureValue = { title: string; desc: string };

/** Detail lengkap satu perusahaan (halaman /cari-industri/[id]). */
export type IndustryCompanyDetail = {
  id: string;
  name: string;
  tagline: string | null;
  industry: string | null;
  companySize: string | null;
  foundedYear: string | null;
  location: string | null;
  address: string | null;
  website: string | null;
  email: string | null;
  phone: string | null;
  linkedin: string | null;
  instagram: string | null;
  about: string | null;
  vision: string | null;
  mission: string | null;
  picName: string | null;
  picRole: string | null;
  picEmail: string | null;
  picPhone: string | null;
  legalEntity: string | null;
  nib: string | null;
  npwp: string | null;
  verified: boolean;
  logoUrl: string | null;
  benefits: string[];
  techStacks: string[];
  cultureValues: IndustryCultureValue[];
  openJobsCount: number;
  openJobs: IndustryJobPreview[];
};

function normalizeCultureValues(value: unknown): IndustryCultureValue[] {
  if (!Array.isArray(value)) return [];
  return value
    .map((item) => (item ?? {}) as Record<string, unknown>)
    .map((item) => ({
      title: typeof item.title === "string" ? item.title.trim() : "",
      desc: typeof item.desc === "string" ? item.desc.trim() : "",
    }))
    .filter((item) => item.title.length > 0);
}

/**
 * Daftar perusahaan dari tabel CompanyProfile di database, dilengkapi
 * jumlah lowongan yang sudah terbit. Juga mengembalikan ringkasan per sektor.
 */
export async function listIndustryCompanies(): Promise<{
  companies: IndustryCompanyListItem[];
  sectors: IndustrySectorSummary[];
}> {
  const [profiles, publishedCounts] = await Promise.all([
    prisma.companyProfile.findMany({
      include: { user: { select: { id: true, name: true } } },
    }),
    prisma.job.groupBy({
      by: ["companyId"],
      where: { status: "PUBLISHED" },
      _count: { _all: true },
    }),
  ]);

  const jobCount = new Map(
    publishedCounts.map((row) => [row.companyId, row._count._all])
  );

  const companies: IndustryCompanyListItem[] = profiles
    .map((profile) => ({
      id: profile.userId,
      name: profile.name ?? profile.user.name,
      industry: profile.industry,
      logoUrl: profile.logoUrl,
      location: profile.location,
      companySize: profile.companySize,
      foundedYear: profile.foundedYear,
      verified: Boolean(profile.legalEntity),
      openJobs: jobCount.get(profile.userId) ?? 0,
      tagline: profile.tagline,
      highlights: profile.techStacks.slice(0, 4),
    }))
    .sort(
      (a, b) => b.openJobs - a.openJobs || a.name.localeCompare(b.name, "id")
    );

  const sectorMap = new Map<string, IndustrySectorSummary>();
  for (const company of companies) {
    const key = (company.industry ?? "").trim();
    if (!key) continue;
    const entry =
      sectorMap.get(key) ?? { sector: key, companiesCount: 0, openJobsCount: 0 };
    entry.companiesCount += 1;
    entry.openJobsCount += company.openJobs;
    sectorMap.set(key, entry);
  }

  const sectors = [...sectorMap.values()].sort(
    (a, b) =>
      b.companiesCount - a.companiesCount ||
      a.sector.localeCompare(b.sector, "id")
  );

  return { companies, sectors };
}

/** Detail satu perusahaan (berdasarkan userId pemilik profil) + lowongan terbit. */
export async function getIndustryCompany(
  id: string
): Promise<IndustryCompanyDetail | null> {
  const profile = await prisma.companyProfile.findUnique({
    where: { userId: id },
    include: { user: { select: { name: true } } },
  });
  if (!profile) return null;

  const jobs = await prisma.job.findMany({
    where: { companyId: id, status: "PUBLISHED" },
    orderBy: [{ publishedAt: "desc" }, { createdAt: "desc" }],
    select: {
      id: true,
      title: true,
      location: true,
      workplaceOption: true,
      workType: true,
      payType: true,
      payMin: true,
      payMax: true,
      showPay: true,
    },
  });

  return {
    id: profile.userId,
    name: profile.name ?? profile.user.name,
    tagline: profile.tagline,
    industry: profile.industry,
    companySize: profile.companySize,
    foundedYear: profile.foundedYear,
    location: profile.location,
    address: profile.address,
    website: profile.website,
    email: profile.email,
    phone: profile.phone,
    linkedin: profile.linkedin,
    instagram: profile.instagram,
    about: profile.about,
    vision: profile.vision,
    mission: profile.mission,
    picName: profile.picName,
    picRole: profile.picRole,
    picEmail: profile.picEmail,
    picPhone: profile.picPhone,
    legalEntity: profile.legalEntity,
    nib: profile.nib,
    npwp: profile.npwp,
    verified: Boolean(profile.legalEntity),
    logoUrl: profile.logoUrl,
    benefits: profile.benefits,
    techStacks: profile.techStacks,
    cultureValues: normalizeCultureValues(profile.cultureValues),
    openJobsCount: jobs.length,
    openJobs: jobs.map((job) => ({
      id: job.id,
      title: job.title,
      location: job.location,
      workplaceOption: job.workplaceOption,
      workType: job.workType,
      salary: formatSalary(job) ?? "Gaji tidak ditampilkan",
    })),
  };
}
