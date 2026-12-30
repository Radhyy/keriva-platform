import type { Prisma } from "@prisma/client";
import { groqChatJson } from "@/lib/groq";
import { prisma } from "@/lib/prisma";

/** Hasil analisis AI untuk satu pelamar. */
export type MatchInsight = {
  matchScore: number;
  matchedSkills: string[];
  missingSkills: string[];
  verdict: string;
  reason: string;
  analyzedAt: string;
};

/** Kandidat siap tampil di halaman AI Talent Matching. */
export type MatchedCandidate = {
  id: string;
  jobId: string;
  jobTitle: string;
  name: string;
  role: string;
  location: string;
  email: string;
  avatarUrl: string | null;
  matchScore: number;
  matchedSkills: string[];
  missingSkills: string[];
  verdict: string;
  reason: string;
  experience: string;
  status: string;
  isSaved: boolean;
  summary: string;
  skills: string[];
};

export type TalentMatchingResult = {
  candidates: MatchedCandidate[];
  jobs: Array<{ id: string; title: string }>;
  analyzedWithAi: boolean;
};

// Data pelamar + lowongan + profil yang dibutuhkan untuk penilaian AI.
const applicationInclude = {
  job: {
    select: {
      id: true,
      title: true,
      location: true,
      workplaceOption: true,
      workType: true,
      idealPrompt: true,
      roles: {
        orderBy: { sortOrder: "asc" },
        select: {
          title: true,
          summary: true,
          responsibilities: true,
          qualifications: true,
        },
      },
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
} as const;

type ApplicationRecord = Prisma.JobApplicationGetPayload<{
  include: typeof applicationInclude;
}>;

type JobRequirement = {
  jobId: string;
  title: string;
  location: string;
  workplaceOption: string;
  workType: string;
  idealPrompt: string;
  requirements: string[];
};

type CandidateInput = {
  id: string;
  name: string;
  applyingToJobId: string;
  headline: string;
  desiredRole: string;
  location: string;
  summary: string;
  skills: string[];
  careers: Array<{ role: string; company: string; period: string; description: string }>;
  educations: Array<{ degree: string; major: string; institution: string; year: string }>;
  certifications: Array<{ title: string; issuer: string; year: string }>;
  languages: Array<{ name: string; level: string }>;
  projects: Array<{ title: string; stack: string; summary: string }>;
};

type AiRawResult = {
  id?: unknown;
  matchScore?: unknown;
  matchedSkills?: unknown;
  missingSkills?: unknown;
  verdict?: unknown;
  reason?: unknown;
};

// Jumlah kandidat per permintaan AI agar prompt tetap ringkas.
const BATCH_SIZE = 10;

const SYSTEM_PROMPT = `Kamu adalah mesin AI Talent Matching pada platform rekrutmen Keriva.
Tugasmu menilai seberapa cocok setiap kandidat dengan lowongan perusahaan yang dilamarnya.

Nilai secara objektif dan konservatif berdasarkan:
1. Kesesuaian keterampilan (skills) kandidat dengan kualifikasi & tanggung jawab lowongan.
2. Relevansi pengalaman kerja (careers) dan proyek dengan posisi yang dilamar.
3. Pendidikan dan sertifikasi yang relevan.
4. Kesesuaian senioritas serta lokasi/tipe kerja.

Panduan skor (integer 0-100):
- 90-100: sangat cocok, hampir seluruh kebutuhan terpenuhi.
- 75-89: cocok, sebagian besar kebutuhan terpenuhi.
- 60-74: cukup cocok, masih ada gap yang bisa dilatih.
- 0-59: kurang cocok, banyak kebutuhan utama belum terpenuhi.
Jangan memberi skor tinggi bila kandidat tidak memiliki keterampilan inti lowongan.

Balas WAJIB dengan JSON valid berformat persis:
{
  "results": [
    {
      "id": "<id kandidat>",
      "matchScore": 0,
      "matchedSkills": ["keterampilan yang benar-benar ada di profil dan dibutuhkan lowongan"],
      "missingSkills": ["keterampilan penting lowongan yang belum dimiliki kandidat"],
      "verdict": "Sangat Cocok" | "Cocok" | "Cukup Cocok" | "Kurang Cocok",
      "reason": "alasan singkat 1-2 kalimat dalam bahasa Indonesia"
    }
  ]
}
Kembalikan tepat satu objek untuk setiap kandidat yang diberikan.`;

function toStringList(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return value
    .filter((item): item is string => typeof item === "string")
    .map((item) => item.trim())
    .filter((item) => item.length > 0)
    .slice(0, 20);
}

function clampScore(value: unknown): number {
  const num = typeof value === "number" ? value : Number(value);
  if (!Number.isFinite(num)) return 0;
  return Math.min(100, Math.max(0, Math.round(num)));
}

function verdictFromScore(score: number): string {
  if (score >= 90) return "Sangat Cocok";
  if (score >= 75) return "Cocok";
  if (score >= 60) return "Cukup Cocok";
  return "Kurang Cocok";
}

/** Perkiraan lama pengalaman dari tahun paling awal pada riwayat karier. */
function deriveExperience(careers: CandidateInput["careers"]): string {
  const years: number[] = [];
  for (const career of careers) {
    const found = (career.period ?? "").match(/(19|20)\d{2}/g);
    if (found) for (const year of found) years.push(Number(year));
  }
  if (years.length === 0) return careers.length > 0 ? "1 thn" : "Fresh Grad";
  const diff = new Date().getFullYear() - Math.min(...years);
  return diff > 0 ? `${diff} thn` : "Fresh Grad";
}

/** Skor cadangan (tanpa AI) berbasis irisan keterampilan dengan kebutuhan lowongan. */
function heuristicInsight(
  candidate: CandidateInput,
  requirementsText: string
): MatchInsight {
  const normalized = requirementsText.toLowerCase();
  const matchedSkills = candidate.skills.filter((skill) =>
    normalized.includes(skill.toLowerCase())
  );

  let score = 55;
  score += Math.min(24, matchedSkills.length * 6);
  score += Math.min(12, candidate.projects.length * 3);
  score += Math.min(9, candidate.careers.length * 4);
  score = Math.min(95, Math.max(40, score));

  return {
    matchScore: score,
    matchedSkills,
    missingSkills: [],
    verdict: verdictFromScore(score),
    reason:
      matchedSkills.length > 0
        ? `Kecocokan awal dari ${matchedSkills.length} keterampilan yang relevan dengan lowongan.`
        : "Profil belum menunjukkan keterampilan yang secara eksplisit diminta lowongan.",
    analyzedAt: new Date().toISOString(),
  };
}

function buildJobRequirements(app: ApplicationRecord): JobRequirement {
  const { job } = app;
  const requirements = job.roles.flatMap((role) => [
    role.summary ?? "",
    ...role.responsibilities,
    ...role.qualifications,
  ]);

  return {
    jobId: job.id,
    title: job.title,
    location: job.location,
    workplaceOption: job.workplaceOption ?? "",
    workType: job.workType ?? "",
    idealPrompt: job.idealPrompt ?? "",
    requirements: requirements.filter((item) => item.trim().length > 0),
  };
}

function buildCandidateInput(app: ApplicationRecord): CandidateInput {
  const profile = app.applicant.profile;
  return {
    id: app.id,
    name: app.applicant.name,
    applyingToJobId: app.jobId,
    headline: profile?.headline ?? "",
    desiredRole: profile?.desiredRole ?? "",
    location: profile?.location ?? "",
    summary: profile?.summary ?? "",
    skills: (profile?.skills ?? []).map((s) => s.name),
    careers: (profile?.careers ?? []).map((c) => ({
      role: c.role,
      company: c.company,
      period: c.period ?? "",
      description: c.description ?? "",
    })),
    educations: (profile?.educations ?? []).map((e) => ({
      degree: e.degree ?? "",
      major: e.major ?? "",
      institution: e.institution,
      year: e.year ?? "",
    })),
    certifications: (profile?.certifications ?? []).map((c) => ({
      title: c.title,
      issuer: c.issuer ?? "",
      year: c.year ?? "",
    })),
    languages: (profile?.languages ?? []).map((l) => ({
      name: l.name,
      level: l.level ?? "",
    })),
    projects: (profile?.projects ?? []).map((p) => ({
      title: p.title,
      stack: p.stack ?? "",
      summary: p.summary ?? "",
    })),
  };
}

/** Kirim satu batch kandidat ke Groq untuk dinilai terhadap kebutuhan lowongan. */
async function analyzeBatch(
  jobs: JobRequirement[],
  candidates: CandidateInput[]
): Promise<AiRawResult[]> {
  const { data } = await groqChatJson<{ results?: AiRawResult[] }>({
    temperature: 0.2,
    messages: [
      { role: "system", content: SYSTEM_PROMPT },
      {
        role: "user",
        content: `Berikut data untuk dinilai. Setiap kandidat dilamar ke lowongan dengan jobId tertentu.

${JSON.stringify({ lowongan: jobs, kandidat: candidates }, null, 0)}

Nilai tiap kandidat terhadap lowongan yang dilamarnya (cocokkan applyingToJobId dengan jobId). Kembalikan JSON sesuai skema.`,
      },
    ],
  });

  return Array.isArray(data?.results) ? data.results : [];
}

/**
 * Mengambil & menilai seluruh pelamar milik sebuah perusahaan.
 * - Memakai hasil AI tersimpan bila ada (kecuali `refresh`).
 * - Menjalankan Groq API (batching) untuk kandidat yang belum dianalisis,
 *   lalu menyimpan matchScore + matchInsights ke database.
 */
export async function getCompanyTalentMatches(
  companyId: string,
  refresh = false
): Promise<TalentMatchingResult> {
  const applications = await prisma.jobApplication.findMany({
    where: { job: { companyId } },
    orderBy: [{ appliedAt: "desc" }],
    include: applicationInclude,
  });

  if (applications.length === 0) {
    return { candidates: [], jobs: [], analyzedWithAi: false };
  }

  const insights = new Map<string, MatchInsight>();
  if (!refresh) {
    for (const app of applications) {
      const stored = app.matchInsights as MatchInsight | null;
      if (stored && typeof stored.matchScore === "number") {
        insights.set(app.id, {
          matchScore: stored.matchScore,
          matchedSkills: Array.isArray(stored.matchedSkills) ? stored.matchedSkills : [],
          missingSkills: Array.isArray(stored.missingSkills) ? stored.missingSkills : [],
          verdict: typeof stored.verdict === "string" ? stored.verdict : verdictFromScore(stored.matchScore),
          reason: typeof stored.reason === "string" ? stored.reason : "",
          analyzedAt: typeof stored.analyzedAt === "string" ? stored.analyzedAt : "",
        });
      }
    }
  }

  const pending = applications.filter((app) => !insights.has(app.id));
  let analyzedWithAi = false;

  if (pending.length > 0) {
    // Peta kebutuhan tiap lowongan (unik per jobId).
    const jobRequirements = new Map<string, JobRequirement>();
    for (const app of applications) {
      if (!jobRequirements.has(app.jobId)) {
        jobRequirements.set(app.jobId, buildJobRequirements(app));
      }
    }
    const jobs = Array.from(jobRequirements.values());
    const inputs = pending.map(buildCandidateInput);

    const aiResults: AiRawResult[] = [];
    for (let i = 0; i < inputs.length; i += BATCH_SIZE) {
      const batch = inputs.slice(i, i + BATCH_SIZE);
      try {
        const part = await analyzeBatch(jobs, batch);
        aiResults.push(...part);
        if (part.length > 0) analyzedWithAi = true;
      } catch (err) {
        console.error("Talent matching AI error:", err);
      }
    }

    const aiById = new Map<string, AiRawResult>();
    for (const result of aiResults) {
      if (typeof result.id === "string") aiById.set(result.id, result);
    }

    for (const app of pending) {
      const raw = aiById.get(app.id);
      const requirementsText = [
        app.job.title,
        jobRequirements.get(app.jobId)?.requirements.join(" ") ?? "",
      ].join(" ");
      const fallback = heuristicInsight(buildCandidateInput(app), requirementsText);

      const score = raw ? clampScore(raw.matchScore) : fallback.matchScore;
      const matchedSkills = toStringList(raw?.matchedSkills);
      const reason = typeof raw?.reason === "string" ? raw.reason.trim() : "";
      const rawVerdict = typeof raw?.verdict === "string" ? raw.verdict.trim() : "";

      insights.set(app.id, {
        matchScore: score > 0 ? score : fallback.matchScore,
        matchedSkills: matchedSkills.length > 0 ? matchedSkills : fallback.matchedSkills,
        missingSkills: toStringList(raw?.missingSkills),
        verdict: rawVerdict || verdictFromScore(score),
        reason: reason || fallback.reason,
        analyzedAt: new Date().toISOString(),
      });
    }

    // Simpan hasil supaya tidak perlu memanggil AI lagi pada load berikutnya.
    await Promise.all(
      pending.map(async (app) => {
        const insight = insights.get(app.id);
        if (!insight) return;
        try {
          await prisma.jobApplication.update({
            where: { id: app.id },
            data: {
              matchScore: insight.matchScore,
              matchInsights: insight as unknown as Prisma.InputJsonValue,
            },
          });
        } catch (err) {
          console.error("Gagal menyimpan matchInsights:", app.id, err);
        }
      })
    );
  }

  const candidates: MatchedCandidate[] = applications
    .map((app) => {
      const profile = app.applicant.profile;
      const insight =
        insights.get(app.id) ?? heuristicInsight(buildCandidateInput(app), app.job.title);
      return {
        id: app.id,
        jobId: app.jobId,
        jobTitle: app.job.title,
        name: app.applicant.name,
        role: profile?.desiredRole || profile?.headline || app.job.title,
        location: profile?.location || app.job.location,
        email: app.applicant.email,
        avatarUrl: profile?.avatarUrl ?? null,
        matchScore: insight.matchScore,
        matchedSkills: insight.matchedSkills,
        missingSkills: insight.missingSkills,
        verdict: insight.verdict,
        reason: insight.reason,
        experience: deriveExperience(buildCandidateInput(app).careers),
        status: app.status,
        isSaved: app.isSaved,
        summary: profile?.summary || "Belum ada ringkasan profil.",
        skills: (profile?.skills ?? []).map((s) => s.name),
      };
    })
    .sort((a, b) => b.matchScore - a.matchScore);

  const jobs = Array.from(
    new Map(applications.map((app) => [app.jobId, app.job.title])).entries()
  ).map(([id, title]) => ({ id, title }));

  return { candidates, jobs, analyzedWithAi };
}
