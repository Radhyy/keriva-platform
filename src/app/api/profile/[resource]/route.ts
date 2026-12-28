import { NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import {
  createItem,
  isResourceKey,
  loadSerializedProfile,
  ProfileInputError,
} from "@/lib/profileResources";

async function getProfileId() {
  const session = await getSession();
  if (!session) return null;

  const profile = await prisma.profile.findUnique({
    where: { userId: session.userId },
    select: { id: true, userId: true },
  });

  if (profile) return profile;

  return prisma.profile.create({
    data: { userId: session.userId },
    select: { id: true, userId: true },
  });
}

/** Tambah satu item profil (karier, pendidikan, sertifikasi, dst.). */
export async function POST(
  request: Request,
  { params }: { params: Promise<{ resource: string }> }
) {
  const { resource } = await params;
  if (!isResourceKey(resource)) {
    return NextResponse.json({ error: "Resource tidak dikenal." }, { status: 404 });
  }

  const profile = await getProfileId();
  if (!profile) {
    return NextResponse.json({ error: "Belum login." }, { status: 401 });
  }

  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "Body tidak valid." }, { status: 400 });
  }

  try {
    await createItem(resource, profile.id, body);
  } catch (error) {
    if (error instanceof ProfileInputError) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    ) {
      return NextResponse.json(
        { error: "Data tersebut sudah ada." },
        { status: 409 }
      );
    }
    throw error;
  }

  return NextResponse.json({
    profile: await loadSerializedProfile(profile.userId),
  });
}
