import { NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import {
  loadSerializedProfile,
  profileInclude,
  serializeProfile,
} from "@/lib/profileResources";

/** Nilai skalar profil yang valid untuk operasi create maupun update. */
type ProfileScalarInput = {
  headline?: string | null;
  phone?: string | null;
  location?: string | null;
  summary?: string | null;
  avatarUrl?: string | null;
  bannerUrl?: string | null;
  profileSlug?: string | null;
  isPublic?: boolean;
  availability?: string | null;
  desiredRole?: string | null;
  jobType?: string | null;
  expectedLocation?: string | null;
  workRights?: string | null;
  expectedSalary?: string | null;
};

function toNullableString(value: unknown): string | null {
  const trimmed = typeof value === "string" ? value.trim() : "";
  return trimmed.length > 0 ? trimmed : null;
}

/** Normalisasi username profil: huruf kecil, spasi jadi tanda hubung. */
function normalizeSlug(value: unknown): string | null {
  const raw = typeof value === "string" ? value.trim().toLowerCase() : "";
  if (!raw) return null;
  return raw.replace(/\s+/g, "-").replace(/[^a-z0-9-]/g, "");
}

async function requireUser() {
  const session = await getSession();
  if (!session) return null;
  return prisma.user.findUnique({ where: { id: session.userId } });
}

/** Ambil profil milik user yang login; dibuat otomatis bila belum ada. */
export async function GET() {
  const user = await requireUser();
  if (!user) {
    return NextResponse.json({ error: "Belum login." }, { status: 401 });
  }

  const profile = await loadSerializedProfile(user.id);
  return NextResponse.json({ profile });
}

/** Perbarui data profil (identitas, ringkasan, preferensi, visibilitas). */
export async function PATCH(request: Request) {
  const user = await requireUser();
  if (!user) {
    return NextResponse.json({ error: "Belum login." }, { status: 401 });
  }

  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "Body tidak valid." }, { status: 400 });
  }

  const data: ProfileScalarInput = {};
  if ("headline" in body) data.headline = toNullableString(body.headline);
  if ("phone" in body) data.phone = toNullableString(body.phone);
  if ("location" in body) data.location = toNullableString(body.location);
  if ("summary" in body) data.summary = toNullableString(body.summary);
  if ("avatarUrl" in body) data.avatarUrl = toNullableString(body.avatarUrl);
  if ("bannerUrl" in body) data.bannerUrl = toNullableString(body.bannerUrl);
  if ("profileSlug" in body) data.profileSlug = normalizeSlug(body.profileSlug);
  if ("isPublic" in body && typeof body.isPublic === "boolean") {
    data.isPublic = body.isPublic;
  }

  if (body.preferences && typeof body.preferences === "object") {
    const preferences = body.preferences as Record<string, unknown>;
    if ("availability" in preferences) {
      data.availability = toNullableString(preferences.availability);
    }
    if ("desiredRole" in preferences) {
      data.desiredRole = toNullableString(preferences.desiredRole);
    }
    if ("jobType" in preferences) {
      data.jobType = toNullableString(preferences.jobType);
    }
    if ("expectedLocation" in preferences) {
      data.expectedLocation = toNullableString(preferences.expectedLocation);
    }
    if ("workRights" in preferences) {
      data.workRights = toNullableString(preferences.workRights);
    }
    if ("expectedSalary" in preferences) {
      data.expectedSalary = toNullableString(preferences.expectedSalary);
    }
  }

  // Nama tampilan disimpan di tabel User.
  let updatedUser = user;
  const fullName = typeof body.fullName === "string" ? body.fullName.trim() : "";
  if (fullName && fullName !== user.name) {
    updatedUser = await prisma.user.update({
      where: { id: user.id },
      data: { name: fullName },
    });
  }

  try {
    const profile = await prisma.profile.upsert({
      where: { userId: user.id },
      create: { userId: user.id, ...data },
      update: data,
      include: profileInclude,
    });

    return NextResponse.json({
      profile: serializeProfile(updatedUser, profile),
    });
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    ) {
      return NextResponse.json(
        { error: "Username profil sudah dipakai." },
        { status: 409 }
      );
    }
    throw error;
  }
}
