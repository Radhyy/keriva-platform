import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { loadSerializedProfile } from "@/lib/profileResources";
import { deleteFromS3, uploadToS3 } from "@/lib/s3";

const ALLOWED_TYPES: Record<string, string> = {
  "application/pdf": "pdf",
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/gif": "gif",
  "application/msword": "doc",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document":
    "docx",
};

const MAX_BYTES = 10 * 1024 * 1024; // 10 MB

function text(formData: FormData, name: string): string {
  const value = formData.get(name);
  return typeof value === "string" ? value.trim() : "";
}

function optText(formData: FormData, name: string): string | null {
  const value = text(formData, name);
  return value.length > 0 ? value : null;
}

/**
 * Simpan (tambah / ubah) lisensi & sertifikasi beserta berkas opsionalnya.
 * Berkas disimpan di S3: certificates/<userId>/<timestamp>-<nama>.<ext>
 * Form fields: id?, title, issuer, year, credentialUrl, file?, removeFile?
 */
export async function POST(request: Request) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Belum login." }, { status: 401 });
  }
  const userId = session.userId;

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return NextResponse.json(
      { error: "Format upload tidak valid." },
      { status: 400 }
    );
  }

  const title = text(formData, "title");
  if (!title) {
    return NextResponse.json(
      { error: "Nama sertifikasi wajib diisi." },
      { status: 400 }
    );
  }

  const id = text(formData, "id");
  const removeFile = text(formData, "removeFile") === "1";
  const fileEntry = formData.get("file");
  const file = fileEntry instanceof File && fileEntry.size > 0 ? fileEntry : null;

  if (file) {
    if (!ALLOWED_TYPES[file.type]) {
      return NextResponse.json(
        { error: "Format berkas harus PDF, JPG, PNG, WebP, GIF, DOC, atau DOCX." },
        { status: 400 }
      );
    }
    if (file.size > MAX_BYTES) {
      return NextResponse.json(
        { error: "Ukuran berkas maksimal 10 MB." },
        { status: 400 }
      );
    }
  }

  try {
    const profile = await prisma.profile.upsert({
      where: { userId },
      create: { userId },
      update: {},
      select: { id: true },
    });

    const existing = id
      ? await prisma.certification.findFirst({
          where: { id, profileId: profile.id },
        })
      : null;
    if (id && !existing) {
      return NextResponse.json(
        { error: "Sertifikasi tidak ditemukan." },
        { status: 404 }
      );
    }

    const data = {
      title,
      issuer: optText(formData, "issuer"),
      year: optText(formData, "year"),
      credentialUrl: optText(formData, "credentialUrl"),
    };

    // Siapkan perubahan berkas.
    let fileData:
      | {
          fileKey: string | null;
          fileUrl: string | null;
          fileName: string | null;
          fileType: string | null;
          fileSize: number | null;
        }
      | undefined;
    let oldKeyToDelete: string | null = null;

    if (file) {
      const ext = ALLOWED_TYPES[file.type];
      const baseName = file.name
        .replace(/\.[^.]+$/, "")
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "")
        .slice(0, 40);
      const key = `certificates/${userId}/${Date.now()}-${baseName || "sertifikat"}.${ext}`;
      const uploaded = await uploadToS3({
        key,
        body: Buffer.from(await file.arrayBuffer()),
        contentType: file.type,
        acl: "public-read",
      });
      fileData = {
        fileKey: uploaded.key,
        fileUrl: uploaded.url,
        fileName: file.name,
        fileType: file.type,
        fileSize: file.size,
      };
      oldKeyToDelete = existing?.fileKey ?? null;
    } else if (removeFile && existing?.fileKey) {
      fileData = {
        fileKey: null,
        fileUrl: null,
        fileName: null,
        fileType: null,
        fileSize: null,
      };
      oldKeyToDelete = existing.fileKey;
    }

    if (existing) {
      await prisma.certification.update({
        where: { id: existing.id },
        data: { ...data, userId, ...(fileData ?? {}) },
      });
    } else {
      await prisma.certification.create({
        data: {
          ...data,
          profileId: profile.id,
          userId,
          ...(fileData ?? {}),
        },
      });
    }

    if (oldKeyToDelete) {
      await deleteFromS3(oldKeyToDelete).catch(() => undefined);
    }

    const serialized = await loadSerializedProfile(userId);
    return NextResponse.json({ profile: serialized });
  } catch (err) {
    console.error("POST /api/profile/certificate error:", err);
    const detail =
      process.env.NODE_ENV !== "production" && err instanceof Error
        ? ` (${err.message.split("\n").filter(Boolean).slice(-1)[0]?.slice(0, 160)})`
        : "";
    return NextResponse.json(
      {
        error: `Gagal menyimpan sertifikasi atau mengunggah berkas.${detail}`,
      },
      { status: 500 }
    );
  }
}
