import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { getCompanyUser } from "@/lib/companySession";

const APPLICATION_STATUSES = [
  "Baru Masuk",
  "Shortlisted",
  "Siap Diundang",
  "Diundang",
  "Diterima",
  "Ditolak",
] as const;

function computeInitialMatchScore(
  skills: string[],
  projectsCount: number,
  careersCount: number,
  jobText: string
): number {
  const normalizedJob = jobText.toLowerCase();
  const matchedSkills = skills.filter((s) =>
    normalizedJob.includes(s.toLowerCase())
  ).length;

  let score = 55;
  score += Math.min(20, matchedSkills * 7);
  score += Math.min(15, projectsCount * 3);
  score += Math.min(10, careersCount * 5);
  return Math.min(99, Math.max(40, score));
}

function formatExperience(careersCount: number): string {
  if (careersCount <= 0) return "Fresh Grad";
  return `${careersCount} pengalaman`;
}

/**
 * Mengambil daftar pelamar (JobApplication) untuk lowongan milik perusahaan yang sedang login.
 */
export async function GET(request: Request) {
  try {
    const company = await getCompanyUser();
    if (!company) {
      return NextResponse.json(
        { error: "Belum login sebagai perusahaan." },
        { status: 401 }
      );
    }

    const { searchParams } = new URL(request.url);
    const statusFilter = searchParams.get("status")?.trim();
    const jobIdFilter = searchParams.get("jobId")?.trim();

    const applications = await prisma.jobApplication.findMany({
      where: {
        job: { companyId: company.id },
        ...(statusFilter &&
        (APPLICATION_STATUSES as readonly string[]).includes(statusFilter)
          ? { status: statusFilter }
          : {}),
        ...(jobIdFilter ? { jobId: jobIdFilter } : {}),
      },
      orderBy: [{ matchScore: "desc" }, { appliedAt: "desc" }],
      include: {
        invitation: {
          select: {
            status: true,
            scheduleDate: true,
            scheduleTime: true,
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

    const formatted = applications.map((app) => {
      const profile = app.applicant.profile;
      return {
        id: app.id,
        jobId: app.jobId,
        jobTitle: app.job.title,
        jobLocation: app.job.location,
        applicantId: app.applicantId,
        name: app.applicant.name,
        email: app.applicant.email,
        role: profile?.desiredRole || profile?.headline || app.job.title,
        location: profile?.location || app.job.location,
        avatarUrl: profile?.avatarUrl ?? null,
        matchScore: app.matchScore,
        projectsCount: profile?.projects.length ?? 0,
        experience: formatExperience(profile?.careers.length ?? 0),
        status: app.status,
        invitationStatus: app.invitation?.status ?? null,
        invitationSchedule: app.invitation?.scheduleDate
          ? `${app.invitation.scheduleDate}${app.invitation.scheduleTime ? ` · ${app.invitation.scheduleTime}` : ""}`
          : null,
        isSaved: app.isSaved,
        appliedAt: app.appliedAt,
        summary: profile?.summary || "Belum ada ringkasan profil.",
        skills: (profile?.skills ?? []).map((s) => s.name),
        cvFileName:
          app.cvFileName ||
          `CV_${app.applicant.name.replace(/\s+/g, "_")}.pdf`,
        coverLetter: app.coverLetter,
      };
    });

    return NextResponse.json({ applications: formatted });
  } catch (err) {
    console.error("GET /api/applications error:", err);
    return NextResponse.json(
      {
        error:
          "Gagal memuat data pelamar. Jika server baru saja update skema database, silakan restart npm run dev.",
      },
      { status: 500 }
    );
  }
}

/**
 * Mengirim lamaran kerja dari akun TALENT yang sedang login ke sebuah lowongan PUBLISHED.
 */
export async function POST(request: Request) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json(
      { error: "Silakan login terlebih dahulu untuk melamar." },
      { status: 401 }
    );
  }

  const user = await prisma.user.findUnique({
    where: { id: session.userId },
    include: {
      profile: {
        include: {
          skills: true,
          projects: true,
          careers: true,
        },
      },
    },
  });

  if (!user) {
    return NextResponse.json(
      { error: "Akun tidak ditemukan." },
      { status: 401 }
    );
  }

  if (user.role === "COMPANY") {
    return NextResponse.json(
      { error: "Akun perusahaan tidak dapat melamar lowongan." },
      { status: 403 }
    );
  }

  let body: {
    jobId?: unknown;
    coverLetter?: unknown;
    cvFileName?: unknown;
    answers?: unknown;
  };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Payload tidak valid." }, { status: 400 });
  }

  const jobId = typeof body.jobId === "string" ? body.jobId.trim() : "";
  if (!jobId) {
    return NextResponse.json(
      { error: "ID lowongan wajib disertakan." },
      { status: 400 }
    );
  }

  const job = await prisma.job.findUnique({
    where: { id: jobId },
    include: { roles: true },
  });
  if (!job || job.status !== "PUBLISHED") {
    return NextResponse.json(
      { error: "Lowongan tidak ditemukan atau sudah ditutup." },
      { status: 404 }
    );
  }

  const existing = await prisma.jobApplication.findUnique({
    where: {
      jobId_applicantId: {
        jobId: job.id,
        applicantId: user.id,
      },
    },
  });
  if (existing) {
    return NextResponse.json(
      { error: "Anda sudah melamar ke lowongan ini." },
      { status: 409 }
    );
  }

  const jobContext = [
    job.title,
    job.idealPrompt ?? "",
    ...job.roles.flatMap((r) => [
      r.title,
      r.summary ?? "",
      ...r.responsibilities,
      ...r.qualifications,
    ]),
  ].join(" ");

  const skills = (user.profile?.skills ?? []).map((s) => s.name);
  const matchScore = computeInitialMatchScore(
    skills,
    user.profile?.projects.length ?? 0,
    user.profile?.careers.length ?? 0,
    jobContext
  );

  // Normalisasi jawaban pertanyaan screening yang dikirim pelamar.
  const rawAnswers = Array.isArray(body.answers) ? body.answers : [];
  const answersToCreate = rawAnswers
    .map((item, idx) => {
      const record = (item ?? {}) as {
        questionId?: unknown;
        question?: unknown;
        answer?: unknown;
      };
      const question =
        typeof record.question === "string" ? record.question.trim() : "";
      if (!question) return null;
      return {
        questionId:
          typeof record.questionId === "string" && record.questionId.trim()
            ? record.questionId.trim()
            : `q-${idx + 1}`,
        question,
        answer:
          typeof record.answer === "string" ? record.answer.trim() : "",
        sortOrder: idx,
      };
    })
    .filter((item): item is NonNullable<typeof item> => item !== null);

  const application = await prisma.jobApplication.create({
    data: {
      jobId: job.id,
      applicantId: user.id,
      status: "Baru Masuk",
      matchScore,
      coverLetter:
        typeof body.coverLetter === "string"
          ? body.coverLetter.trim() || null
          : null,
      cvFileName:
        typeof body.cvFileName === "string"
          ? body.cvFileName.trim() || null
          : null,
      ...(answersToCreate.length > 0
        ? { answers: { create: answersToCreate } }
        : {}),
    },
  });

  return NextResponse.json({ application }, { status: 201 });
}
