import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCompanyUser } from "@/lib/companySession";

const JOB_STATUSES = ["DRAFT", "PUBLISHED", "CLOSED"] as const;

/** Mengubah status lowongan milik perusahaan yang sedang login. */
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

  const requestedStatus =
    typeof body.status === "string" ? body.status.trim().toUpperCase() : "";
  if (!(JOB_STATUSES as readonly string[]).includes(requestedStatus)) {
    return NextResponse.json({ error: "Status tidak valid." }, { status: 400 });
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

  const job = await prisma.job.update({
    where: { id: existing.id },
    data: {
      status: requestedStatus,
      publishedAt:
        requestedStatus === "PUBLISHED"
          ? (existing.publishedAt ?? new Date())
          : existing.publishedAt,
    },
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
