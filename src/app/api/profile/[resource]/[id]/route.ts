import { NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import {
  deleteItem,
  isResourceKey,
  loadSerializedProfile,
  ProfileInputError,
  updateItem,
} from "@/lib/profileResources";

async function getSessionUserId() {
  const session = await getSession();
  return session?.userId ?? null;
}

/** Ubah satu item profil milik user yang login. */
export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ resource: string; id: string }> }
) {
  const { resource, id } = await params;
  if (!isResourceKey(resource)) {
    return NextResponse.json({ error: "Resource tidak dikenal." }, { status: 404 });
  }

  const userId = await getSessionUserId();
  if (!userId) {
    return NextResponse.json({ error: "Belum login." }, { status: 401 });
  }

  const profile = await prisma.profile.findUnique({
    where: { userId },
    select: { id: true },
  });
  if (!profile) {
    return NextResponse.json({ error: "Profil tidak ditemukan." }, { status: 404 });
  }

  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "Body tidak valid." }, { status: 400 });
  }

  try {
    const count = await updateItem(resource, id, profile.id, body);
    if (count === 0) {
      return NextResponse.json(
        { error: "Item tidak ditemukan." },
        { status: 404 }
      );
    }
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

  return NextResponse.json({ profile: await loadSerializedProfile(userId) });
}

/** Hapus satu item profil milik user yang login. */
export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ resource: string; id: string }> }
) {
  const { resource, id } = await params;
  if (!isResourceKey(resource)) {
    return NextResponse.json({ error: "Resource tidak dikenal." }, { status: 404 });
  }

  const userId = await getSessionUserId();
  if (!userId) {
    return NextResponse.json({ error: "Belum login." }, { status: 401 });
  }

  const profile = await prisma.profile.findUnique({
    where: { userId },
    select: { id: true },
  });
  if (!profile) {
    return NextResponse.json({ error: "Profil tidak ditemukan." }, { status: 404 });
  }

  const count = await deleteItem(resource, id, profile.id);
  if (count === 0) {
    return NextResponse.json({ error: "Item tidak ditemukan." }, { status: 404 });
  }

  return NextResponse.json({ profile: await loadSerializedProfile(userId) });
}
