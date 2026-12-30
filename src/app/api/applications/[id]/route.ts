import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCompanyUser } from "@/lib/companySession";
import { ensureInvitationForApplication } from "@/lib/invitationAi";

const APPLICATION_STATUSES = [
  "Baru Masuk",
  "Shortlisted",
  "Siap Diundang",
  "Diundang",
  "Diterima",
  "Ditolak",
] as const;

/**
 * Mengambil detail lengkap satu pelamar (JobApplication + seluruh profil pelamar)
 * untuk perusahaan pemilik lowongan.
 */
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    const company = await getCompanyUser();
    if (!company) {
      return NextResponse.json(
        { error: "Belum login sebagai perusahaan." },
        { status: 401 }
      );
    }

    const app = await prisma.jobApplication.findFirst({
      where: {
        id,
        job: { companyId: company.id },
      },
      include: {
        answers: { orderBy: { sortOrder: "asc" } },
        invitation: {
          select: {
            status: true,
            scheduleDate: true,
            scheduleTime: true,
            interviewMode: true,
          },
        },
        job: {
          select: {
            id: true,
            title: true,
            location: true,
            workplaceOption: true,
            workType: true,
          },
        },
        applicant: {
          select: {
            id: true,
            name: true,
            email: true,
            profile: {
              include: {
                careers: { orderBy: { sortOrder: "asc" } },
                educations: { orderBy: { sortOrder: "asc" } },
                certifications: { orderBy: { sortOrder: "asc" } },
                skills: { orderBy: { sortOrder: "asc" } },
                languages: true,
                projects: { orderBy: { sortOrder: "asc" } },
              },
            },
          },
        },
      },
    });

    if (!app) {
      return NextResponse.json(
        { error: "Data pelamar tidak ditemukan." },
        { status: 404 }
      );
    }

    const profile = app.applicant.profile;
    const careers = (profile?.careers ?? []).map((c) => ({
      role: c.role,
      company: c.company,
      period: c.period || "-",
      description: c.description || "",
    }));

    const candidate = {
      id: app.id,
      jobId: app.jobId,
      jobTitle: app.job.title,
      name: app.applicant.name,
      role: profile?.desiredRole || profile?.headline || app.job.title,
      location: profile?.location || app.job.location,
      email: app.applicant.email,
      avatarUrl: profile?.avatarUrl ?? null,
      matchScore: app.matchScore,
      projectsCount: profile?.projects.length ?? 0,
      experience:
        careers.length > 0 ? `${careers.length} pengalaman` : "Fresh Grad",
      status: app.status,
      invitationStatus: app.invitation?.status ?? null,
      invitationSchedule: app.invitation?.scheduleDate
        ? `${app.invitation.scheduleDate}${app.invitation.scheduleTime ? ` · ${app.invitation.scheduleTime}` : ""} (${app.invitation.interviewMode})`
        : null,
      isSaved: app.isSaved,
      appliedAt: app.appliedAt,
      coverLetter: app.coverLetter,
      answers: (app.answers ?? []).map((a) => ({
        question: a.question,
        answer: a.answer,
      })),
      summary: profile?.summary || "Belum ada ringkasan profil.",
      careers,
      educations: (profile?.educations ?? []).map((e) => ({
        degree: e.degree || "-",
        major: e.major || "-",
        institution: e.institution,
        year: e.year || "-",
      })),
      licenses: (profile?.certifications ?? []).map((cert) => ({
        title: cert.title,
        issuer: cert.issuer || "-",
        year: cert.year || "-",
        image: cert.fileUrl || "/sertifikat-dummy.png",
      })),
      skills: (profile?.skills ?? []).map((s) => s.name),
      languages: (profile?.languages ?? []).map((l) => ({
        name: l.name,
        level: l.level || "Menengah",
      })),
      projects: (profile?.projects ?? []).map((p) => ({
        title: p.title,
        stack: p.stack || "-",
        summary: p.summary || "",
      })),
      cvFileName:
        app.cvFileName ||
        `CV_${app.applicant.name.replace(/\s+/g, "_")}.pdf`,
    };

    return NextResponse.json({ candidate });
  } catch (err) {
    console.error("GET /api/applications/[id] error:", err);
    return NextResponse.json(
      { error: "Gagal memuat detail pelamar." },
      { status: 500 }
    );
  }
}

/**
 * Mengubah status seleksi atau status simpan (bookmark) pelamar.
 */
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

  let body: { status?: unknown; isSaved?: unknown };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Payload tidak valid." }, { status: 400 });
  }

  const existing = await prisma.jobApplication.findFirst({
    where: {
      id,
      job: { companyId: company.id },
    },
    select: { id: true },
  });
  if (!existing) {
    return NextResponse.json(
      { error: "Data pelamar tidak ditemukan." },
      { status: 404 }
    );
  }

  const data: Record<string, unknown> = {};

  if (body.status !== undefined) {
    const requestedStatus =
      typeof body.status === "string" ? body.status.trim() : "";
    if (!(APPLICATION_STATUSES as readonly string[]).includes(requestedStatus)) {
      return NextResponse.json(
        { error: "Status seleksi tidak valid." },
        { status: 400 }
      );
    }
    data.status = requestedStatus;
  }

  if (typeof body.isSaved === "boolean") {
    data.isSaved = body.isSaved;
  }

  if (Object.keys(data).length === 0) {
    return NextResponse.json(
      { error: "Tidak ada data yang diperbarui." },
      { status: 400 }
    );
  }

  const application = await prisma.jobApplication.update({
    where: { id: existing.id },
    data,
  });

  if (data.status === "Siap Diundang") {
    await ensureInvitationForApplication(existing.id).catch((err) => {
      console.error("Gagal membuat draf undangan AI otomatis:", err);
    });
  }

  return NextResponse.json({ application });
}
