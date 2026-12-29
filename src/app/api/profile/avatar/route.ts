import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { uploadToS3 } from "@/lib/s3";

const ALLOWED_TYPES: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/gif": "gif",
};

const MAX_BYTES = 5 * 1024 * 1024; // 5 MB

/**
 * Mengunggah foto profil user ke folder `profile/` di bucket S3 KilatStorage
 * dan menyimpan URL publiknya ke `Profile.avatarUrl`.
 */
export async function POST(request: Request) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Belum login." }, { status: 401 });
  }

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return NextResponse.json(
      { error: "Format upload tidak valid." },
      { status: 400 }
    );
  }

  const file = formData.get("file");
  if (!(file instanceof File)) {
    return NextResponse.json(
      { error: "File foto tidak ditemukan." },
      { status: 400 }
    );
  }

  const ext = ALLOWED_TYPES[file.type];
  if (!ext) {
    return NextResponse.json(
      { error: "Format foto harus JPG, PNG, WebP, atau GIF." },
      { status: 400 }
    );
  }

  if (file.size > MAX_BYTES) {
    return NextResponse.json(
      { error: "Ukuran foto maksimal 5 MB." },
      { status: 400 }
    );
  }

  try {
    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    const key = `profile/${session.userId}-${Date.now()}.${ext}`;

    const uploaded = await uploadToS3({
      key,
      body: buffer,
      contentType: file.type,
      acl: "public-read",
    });

    await prisma.profile.upsert({
      where: { userId: session.userId },
      create: {
        userId: session.userId,
        avatarUrl: uploaded.url,
      },
      update: {
        avatarUrl: uploaded.url,
      },
    });

    return NextResponse.json({
      avatarUrl: uploaded.url,
      key: uploaded.key,
    });
  } catch (err) {
    console.error("POST /api/profile/avatar error:", err);
    return NextResponse.json(
      { error: "Gagal mengunggah foto ke object storage." },
      { status: 500 }
    );
  }
}
