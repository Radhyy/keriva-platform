import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCompanyUser } from "@/lib/companySession";

const JOB_STATUSES = ["DRAFT", "PUBLISHED", "CLOSED"] as const;

type RolePayload = {
  title?: unknown;
  summary?: unknown;
  responsibilities?: unknown;
  qualifications?: unknown;
};

function sanitizeStringArray(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return value
    .map((item) => (typeof item === "string" ? item.trim() : ""))
    .filter(Boolean);
}

/** Mengambil detail satu lowongan milik perusahaan yang sedang login. */
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

  const company = await getCompanyUser();
  if (!company) {
    return NextResponse.json(
      { error: "Belum login sebagai perusahaan." },
      { status: 401 }
    );
  }

  const job = await prisma.job.findFirst({
    where: { id, companyId: company.id },
    include: { roles: { orderBy: { sortOrder: "asc" } } },
  });
  if (!job) {
    return NextResponse.json(
      { error: "Lowongan tidak ditemukan." },
      { status: 404 }
    );
  }

  return NextResponse.json({ job });
}

/** Mengubah status atau detail lengkap lowongan milik perusahaan yang sedang login. */
export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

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

  const existing = await prisma.job.findFirst({
    where: { id, companyId: company.id },
    select: { id: true, publishedAt: true },
  });
  if (!existing) {
    return NextResponse.json(
      { error: "Lowongan tidak ditemukan." },
      { status: 404 }
    );
  }

  const data: Record<string, unknown> = {};

  if (body.status !== undefined) {
    const requestedStatus =
      typeof body.status === "string" ? body.status.trim().toUpperCase() : "";
    if (!(JOB_STATUSES as readonly string[]).includes(requestedStatus)) {
      return NextResponse.json({ error: "Status tidak valid." }, { status: 400 });
    }
    data.status = requestedStatus;
    data.publishedAt =
      requestedStatus === "PUBLISHED"
        ? (existing.publishedAt ?? new Date())
        : existing.publishedAt;
  }

  if (typeof body.title === "string") {
    const trimmed = body.title.trim();
    if (!trimmed) {
      return NextResponse.json(
        { error: "Judul lowongan wajib diisi." },
        { status: 400 }
      );
    }
    data.title = trimmed;
  }

  if (typeof body.location === "string") {
    const trimmed = body.location.trim();
    if (!trimmed) {
      return NextResponse.json(
        { error: "Lokasi lowongan wajib diisi." },
        { status: 400 }
      );
    }
    data.location = trimmed;
  }

  if (typeof body.workplaceOption === "string") {
    data.workplaceOption = body.workplaceOption.trim() || "On-site";
  }
  if (typeof body.workType === "string") {
    data.workType = body.workType.trim() || "Full-time";
  }
  if (typeof body.payType === "string") {
    data.payType = body.payType.trim() || "Per bulan";
  }
  if (typeof body.currency === "string") {
    data.currency = body.currency.trim() || "IDR";
  }
  if (body.payMin !== undefined) {
    data.payMin = typeof body.payMin === "string" ? body.payMin.trim() : "";
  }
  if (body.payMax !== undefined) {
    data.payMax = typeof body.payMax === "string" ? body.payMax.trim() : "";
  }
  if (typeof body.showPay === "boolean") {
    data.showPay = body.showPay;
  }
  if (typeof body.advertisePrivately === "boolean") {
    data.advertisePrivately = body.advertisePrivately;
  }
  if (typeof body.adTier === "string") {
    data.adTier = body.adTier.trim() || "standar";
  }
  if (typeof body.idealPrompt === "string") {
    data.idealPrompt = body.idealPrompt.trim() || null;
  }

  if (Array.isArray(body.roles)) {
    const rolesToCreate = (body.roles as RolePayload[])
      .map((role, index) => ({
        title: typeof role.title === "string" ? role.title.trim() : "",
        summary: typeof role.summary === "string" ? role.summary.trim() : "",
        responsibilities: sanitizeStringArray(role.responsibilities),
        qualifications: sanitizeStringArray(role.qualifications),
        sortOrder: index,
      }))
      .filter((role) => role.title.length > 0);

    data.roles = {
      deleteMany: {},
      create: rolesToCreate,
    };
  }

  if (Object.keys(data).length === 0) {
    return NextResponse.json(
      { error: "Tidak ada data yang diperbarui." },
      { status: 400 }
    );
  }

  const job = await prisma.job.update({
    where: { id: existing.id },
    data,
    include: { roles: { orderBy: { sortOrder: "asc" } } },
  });

  return NextResponse.json({ job });
}

/** Menghapus lowongan milik perusahaan yang sedang login. */
export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

  const company = await getCompanyUser();
  if (!company) {
    return NextResponse.json(
      { error: "Belum login sebagai perusahaan." },
      { status: 401 }
    );
  }

  const deleted = await prisma.job.deleteMany({
    where: { id, companyId: company.id },
  });
  if (deleted.count === 0) {
    return NextResponse.json(
      { error: "Lowongan tidak ditemukan." },
      { status: 404 }
    );
  }

  return NextResponse.json({ ok: true });
}
