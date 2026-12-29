import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCompanyUser } from "@/lib/companySession";
import { deleteFromS3, getS3ObjectUrl, uploadToS3 } from "@/lib/s3";

const MAX_LOGO_BYTES = 3 * 1024 * 1024;

const EXTENSIONS: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

/** Unggah logo perusahaan ke S3 lalu simpan key & URL-nya ke database. */
export async function POST(request: Request) {
  const company = await getCompanyUser();
  if (!company) {
    return NextResponse.json(
      { error: "Belum login sebagai perusahaan." },
      { status: 401 }
    );
  }

  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return NextResponse.json(
      { error: "Berkas tidak dapat dibaca." },
      { status: 400 }
    );
  }

  const file = form.get("file");
  if (!(file instanceof File) || file.size === 0) {
    return NextResponse.json(
      { error: "Pilih berkas logo terlebih dahulu." },
      { status: 400 }
    );
  }

  const extension = EXTENSIONS[file.type];
  if (!extension) {
    return NextResponse.json(
      { error: "Format logo harus JPG, PNG, atau WebP." },
      { status: 400 }
    );
  }

  if (file.size > MAX_LOGO_BYTES) {
    return NextResponse.json(
      { error: "Ukuran logo maksimal 3 MB." },
      { status: 400 }
    );
  }

  const previous = await prisma.companyProfile.findUnique({
    where: { userId: company.id },
    select: { logoKey: true },
  });

  const key = `company-logos/${company.id}-${Date.now()}.${extension}`;

  try {
    await uploadToS3({
      key,
      body: Buffer.from(await file.arrayBuffer()),
      contentType: file.type,
      acl: "public-read",
    });
  } catch (error) {
    console.error("[company/profile/logo] upload", error);
    return NextResponse.json(
      { error: "Gagal mengunggah logo ke penyimpanan." },
      { status: 502 }
    );
  }

  const user = await prisma.user.findUnique({
    where: { id: company.id },
    select: { name: true, email: true, picName: true },
  });

  const logoUrl = getS3ObjectUrl(key);

  const profile = await prisma.companyProfile.upsert({
    where: { userId: company.id },
    update: { logoKey: key, logoUrl },
    create: {
      userId: company.id,
      name: user?.name ?? null,
      email: user?.email ?? null,
      picName: user?.picName ?? null,
      logoKey: key,
      logoUrl,
    },
  });

  // Hapus logo lama agar tidak menumpuk di bucket (abaikan bila gagal).
  if (previous?.logoKey && previous.logoKey !== key) {
    try {
      await deleteFromS3(previous.logoKey);
    } catch {
      // Abaikan kegagalan pembersihan berkas lama.
    }
  }

  return NextResponse.json({
    logoKey: profile.logoKey,
    logoUrl: profile.logoUrl,
  });
}
