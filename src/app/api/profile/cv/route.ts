import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import {
  loadSerializedProfile,
  profileInclude,
  serializeProfile,
} from "@/lib/profileResources";
import { generateAtsCvPdf } from "@/lib/cvPdf";
import { tailorCvForRole } from "@/lib/cvTailor";
import { deleteFromS3, uploadToS3 } from "@/lib/s3";

/** Ubah teks menjadi potongan aman untuk nama berkas. */
function slugify(value: string, fallback: string): string {
  const slug = value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 40);
  return slug || fallback;
}

/**
 * Generate CV ATS dari profil pengguna yang login, simpan PDF-nya ke S3,
 * lalu catat tautannya di profil.
 * Body (JSON): { targetRole?: string, targetCompany?: string }
 */
export async function POST(request: Request) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Belum login." }, { status: 401 });
  }
  const userId = session.userId;

  let body: Record<string, unknown> = {};
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    body = {};
  }
  const targetRole =
    typeof body.targetRole === "string" ? body.targetRole.trim() : "";
  const targetCompany =
    typeof body.targetCompany === "string" ? body.targetCompany.trim() : "";

  try {
    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user) {
      return NextResponse.json({ error: "Belum login." }, { status: 401 });
    }

    const profile = await prisma.profile.upsert({
      where: { userId },
      create: { userId },
      update: {},
      include: profileInclude,
    });

    const serialized = serializeProfile(user, profile);

    // AI CV Agent menyesuaikan isi CV dengan posisi & perusahaan tujuan.
    // Bila AI gagal, CV tetap dibuat memakai data profil apa adanya.
    const tailored = await tailorCvForRole(serialized, {
      targetRole,
      targetCompany,
    }).catch((err: unknown) => {
      console.warn("tailorCvForRole gagal, memakai data profil mentah:", err);
      return null;
    });

    const pdfBytes = await generateAtsCvPdf(serialized, {
      targetRole,
      targetCompany,
      tailor: tailored,
    });

    const nameSlug = slugify(
      serialized.personal.fullName || user.name,
      "pelamar"
    );
    const roleSlug = slugify(targetRole || "cv", "cv");
    const fileName = `${nameSlug}_ATS_${roleSlug}.pdf`;
    const key = `cvs/${userId}/${Date.now()}-${nameSlug}-${roleSlug}.pdf`;

    const uploaded = await uploadToS3({
      key,
      body: Buffer.from(pdfBytes),
      contentType: "application/pdf",
      acl: "public-read",
    });

    const previousKey = profile.cvKey;
    await prisma.profile.update({
      where: { userId },
      data: {
        cvKey: uploaded.key,
        cvUrl: uploaded.url,
        cvFileName: fileName,
        cvGeneratedAt: new Date(),
      },
    });

    if (previousKey && previousKey !== uploaded.key) {
      await deleteFromS3(previousKey).catch(() => undefined);
    }

    return NextResponse.json({
      cvUrl: uploaded.url,
      cvFileName: fileName,
      tailored,
      profile: await loadSerializedProfile(userId),
    });
  } catch (err) {
    console.error("POST /api/profile/cv error:", err);
    const detail =
      process.env.NODE_ENV !== "production" && err instanceof Error
        ? ` (${err.message.split("\n").filter(Boolean).slice(-1)[0]?.slice(0, 160)})`
        : "";
    return NextResponse.json(
      { error: `Gagal membuat atau mengunggah CV ATS.${detail}` },
      { status: 500 }
    );
  }
}
