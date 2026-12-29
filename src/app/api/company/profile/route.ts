import { NextResponse } from "next/server";
import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { getCompanyUser } from "@/lib/companySession";

// Kolom teks profil perusahaan yang boleh dikirim dari frontend.
const TEXT_FIELDS = [
  "name",
  "tagline",
  "industry",
  "companySize",
  "foundedYear",
  "location",
  "address",
  "website",
  "email",
  "phone",
  "linkedin",
  "instagram",
  "about",
  "vision",
  "mission",
  "picName",
  "picRole",
  "picEmail",
  "picPhone",
  "legalEntity",
  "nib",
  "npwp",
] as const;

function toTextOrNull(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : null;
}

function toStringArray(value: unknown): string[] | null {
  if (!Array.isArray(value)) return null;
  return value
    .filter((item): item is string => typeof item === "string")
    .map((item) => item.trim())
    .filter((item) => item.length > 0);
}

function toCultureValues(
  value: unknown
): Array<{ title: string; desc: string }> | null {
  if (!Array.isArray(value)) return null;
  return value
    .map((item) => (item ?? {}) as Record<string, unknown>)
    .map((item) => ({
      title: typeof item.title === "string" ? item.title.trim() : "",
      desc: typeof item.desc === "string" ? item.desc.trim() : "",
    }))
    .filter((item) => item.title.length > 0);
}

/** Mengambil baris profil; dibuat otomatis (terisi nama/email akun) bila belum ada. */
async function ensureProfile(userId: string) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { name: true, email: true, picName: true },
  });
  if (!user) return null;

  return prisma.companyProfile.upsert({
    where: { userId },
    update: {},
    create: {
      userId,
      name: user.name,
      email: user.email,
      picName: user.picName,
    },
  });
}

/** Profil perusahaan milik akun yang sedang login. */
export async function GET() {
  const company = await getCompanyUser();
  if (!company) {
    return NextResponse.json(
      { error: "Belum login sebagai perusahaan." },
      { status: 401 }
    );
  }

  const profile = await ensureProfile(company.id);
  if (!profile) {
    return NextResponse.json({ error: "Akun tidak ditemukan." }, { status: 404 });
  }

  return NextResponse.json({ profile });
}

/** Memperbarui profil perusahaan. Hanya field yang dikirim yang diubah. */
export async function PATCH(request: Request) {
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

  if (!(await ensureProfile(company.id))) {
    return NextResponse.json({ error: "Akun tidak ditemukan." }, { status: 404 });
  }

  const data: Record<string, unknown> = {};

  for (const field of TEXT_FIELDS) {
    if (field in body) data[field] = toTextOrNull(body[field]);
  }

  const benefits = toStringArray(body.benefits);
  if (benefits) data.benefits = benefits;

  const techStacks = toStringArray(body.techStacks);
  if (techStacks) data.techStacks = techStacks;

  const cultureValues = toCultureValues(body.cultureValues);
  if (cultureValues) data.cultureValues = cultureValues;

  if (Object.keys(data).length === 0) {
    return NextResponse.json(
      { error: "Tidak ada perubahan yang dikirim." },
      { status: 400 }
    );
  }

  try {
    const profile = await prisma.companyProfile.update({
      where: { userId: company.id },
      data: data as Prisma.CompanyProfileUpdateInput,
    });

    // Jaga agar nama & PIC akun (dipakai sidebar/menu) tetap sinkron.
    const accountData: { name?: string; picName?: string } = {};
    if (typeof data.name === "string") accountData.name = data.name;
    if (typeof data.picName === "string") accountData.picName = data.picName;
    if (Object.keys(accountData).length > 0) {
      await prisma.user.update({
        where: { id: company.id },
        data: accountData,
      });
    }

    return NextResponse.json({ profile });
  } catch (error) {
    console.error("[company/profile PATCH]", error);
    return NextResponse.json(
      { error: "Gagal menyimpan profil perusahaan." },
      { status: 500 }
    );
  }
}
