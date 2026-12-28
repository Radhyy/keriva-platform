import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCompanyUser } from "@/lib/companySession";

const JOB_STATUSES = ["DRAFT", "PUBLISHED", "CLOSED"] as const;

export type JobStatusValue = (typeof JOB_STATUSES)[number];

function toText(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

function toTextArray(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return value
    .filter((item): item is string => typeof item === "string")
    .map((item) => item.trim())
    .filter((item) => item.length > 0);
}

/** Daftar lowongan milik perusahaan yang sedang login. */
export async function GET() {
  const company = await getCompanyUser();
  if (!company) {
    return NextResponse.json(
      { error: "Belum login sebagai perusahaan." },
      { status: 401 }
    );
  }

  const jobs = await prisma.job.findMany({
    where: { companyId: company.id },
    orderBy: { createdAt: "desc" },
    include: { roles: { orderBy: { sortOrder: "asc" } } },
  });

  return NextResponse.json({ jobs });
}

/** Membuat lowongan baru (draf atau terbit) beserta role hasil AI Job Decomposer. */
export async function POST(request: Request) {
  const company = await getCompanyUser();
  if (!company) {
    return NextResponse.json(
      { error: "Belum login sebagai perusahaan." },
      { status: 401 }
    );
  }

  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "Body tidak valid." }, { status: 400 });
  }

  const title = toText(body.title);
  const location = toText(body.location);
  if (!title || !location) {
    return NextResponse.json(
      { error: "Judul posisi dan lokasi lowongan wajib diisi." },
      { status: 400 }
    );
  }

  const requestedStatus = toText(body.status).toUpperCase();
  const status: JobStatusValue = (
    JOB_STATUSES as readonly string[]
  ).includes(requestedStatus)
    ? (requestedStatus as JobStatusValue)
    : "DRAFT";

  const rolesInput = Array.isArray(body.roles) ? body.roles : [];
  const roles = rolesInput
    .map((item) => (item ?? {}) as Record<string, unknown>)
    .filter((item) => toText(item.title))
    .map((item, index) => ({
      title: toText(item.title),
      summary: toText(item.summary) || null,
      responsibilities: toTextArray(item.responsibilities),
      qualifications: toTextArray(item.qualifications),
      sortOrder: index,
    }));

  const job = await prisma.job.create({
    data: {
      companyId: company.id,
      title,
      location,
      status,
      idealPrompt: toText(body.idealPrompt) || null,
      attachedFileName: toText(body.attachedFileName) || null,
      workplaceOption: toText(body.workplaceOption) || null,
      workType: toText(body.workType) || null,
      payType: toText(body.payType) || null,
      currency: toText(body.currency) || null,
      payMin: toText(body.payMin) || null,
      payMax: toText(body.payMax) || null,
      showPay: body.showPay !== false,
      advertisePrivately: body.advertisePrivately === true,
      adTier: toText(body.adTier) || null,
      publishedAt: status === "PUBLISHED" ? new Date() : null,
      roles: { create: roles },
    },
    include: { roles: { orderBy: { sortOrder: "asc" } } },
  });

  return NextResponse.json({ job }, { status: 201 });
}
