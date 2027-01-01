import { groqChatJson } from "@/lib/groq";
import { prisma } from "@/lib/prisma";
import { toAbsoluteUrl } from "@/lib/appUrl";

export type InvitationTone = "hangat" | "formal" | "ringkas";

export interface DraftContext {
  candidateName: string;
  roleTitle: string;
  companyName: string;
  matchScore: number;
  scheduleDate?: string | null;
  scheduleTime?: string | null;
  interviewMode?: string | null;
  meetingLink?: string | null;
  interviewerName?: string | null;
  tone?: InvitationTone;
  /** Tautan absolut ke halaman Lamaran Saya (tempat pelamar memperbarui status). */
  applicationUrl?: string | null;
}

function buildFallbackDraft(ctx: DraftContext): {
  subject: string;
  body: string;
} {
  const dateText = ctx.scheduleDate || "Jadwal akan dikonfirmasi";
  const timeText = ctx.scheduleTime || "10:00 WIB";
  const modeText = ctx.interviewMode || "Online";
  const linkLine = ctx.meetingLink
    ? `- Tautan / Lokasi: ${ctx.meetingLink}`
    : "- Tautan / Lokasi: Akan dikirim setelah konfirmasi kehadiran";
  const interviewerLine = ctx.interviewerName
    ? `- Pewawancara: ${ctx.interviewerName}\n`
    : "";

  const subject = `Undangan Wawancara – Posisi ${ctx.roleTitle} di ${ctx.companyName}`;
  const updateLine = ctx.applicationUrl
    ? `\nSilakan perbarui status lamaran Anda (menerima/menolak undangan) melalui halaman Lamaran Saya di Keriva:\n${ctx.applicationUrl}\n`
    : "";
  const body = `Halo ${ctx.candidateName},

Terima kasih telah melamar posisi ${ctx.roleTitle} di ${ctx.companyName} melalui Keriva. Berdasarkan peninjauan profil dan kecocokan skill Anda (${ctx.matchScore}% Match), kami mengundang Anda untuk mengikuti sesi wawancara bersama tim kami:

- Hari/Tanggal: ${dateText}
- Waktu: ${timeText}
- Format: ${modeText}
${linkLine}
${interviewerLine}
Silakan konfirmasi ketersediaan Anda melalui tombol Terima atau Tolak Undangan pada halaman Lamaran Saya di dashboard Keriva.
${updateLine}
Salam hangat,
Tim Rekrutmen ${ctx.companyName}`;

  return { subject, body };
}

export async function generateInvitationDraftWithAi(
  ctx: DraftContext
): Promise<{ subject: string; body: string; usedAi: boolean }> {
  const toneGuide =
    ctx.tone === "formal"
      ? "Gunakan bahasa Indonesia yang formal, rapi, dan korporat."
      : ctx.tone === "ringkas"
        ? "Gunakan bahasa Indonesia yang padat, jelas, dan to the point."
        : "Gunakan bahasa Indonesia yang profesional, hangat, dan ramah.";

  const scheduleInfo = [
    `Tanggal: ${ctx.scheduleDate || "Belum ditentukan (minta kandidat konfirmasi ketersediaan)"}`,
    `Waktu: ${ctx.scheduleTime || "10:00 WIB"}`,
    `Format: ${ctx.interviewMode || "Online"}`,
    `Link Meeting / Lokasi: ${ctx.meetingLink || "Akan dikirimkan setelah konfirmasi"}`,
    `Pewawancara: ${ctx.interviewerName || "Tim Rekrutmen & Hiring Manager"}`,
  ].join("\n");

  const applicationUrl = ctx.applicationUrl?.trim() || "";
  const urlInstruction = applicationUrl
    ? `Wajib mencantumkan tautan berikut apa adanya agar kandidat dapat memperbarui status (menerima/menolak undangan) di website Keriva: ${applicationUrl}`
    : "Ajak kandidat mengonfirmasi melalui halaman Lamaran Saya di Keriva.";

  try {
    const { data } = await groqChatJson<{ subject?: string; body?: string }>({
      temperature: 0.4,
      messages: [
        {
          role: "system",
          content: `Kamu adalah asisten rekrutmen HR profesional di platform Keriva.
Tugasmu menulis draf email undangan wawancara kerja dalam bahasa Indonesia.
${toneGuide}
Wajib mengembalikan JSON valid dengan format persis:
{
  "subject": "subjek email singkat dan jelas",
  "body": "isi email lengkap siap kirim"
}
Sertakan detail jadwal, format wawancara, link meeting/lokasi (jika ada), serta ajakan agar kandidat mengonfirmasi melalui halaman Lamaran Saya di Keriva.
${urlInstruction}`,
        },
        {
          role: "user",
          content: `Buat draf email undangan wawancara untuk kandidat berikut:
- Nama Kandidat: ${ctx.candidateName}
- Posisi Dilamar: ${ctx.roleTitle}
- Nama Perusahaan: ${ctx.companyName}
- Skor AI Talent Match: ${ctx.matchScore}%
${scheduleInfo}`,
        },
      ],
    });

    const subject = data?.subject?.trim();
    const body = data?.body?.trim();
    if (subject && body) {
      return { subject, body, usedAi: true };
    }
  } catch (err) {
    console.warn("Groq draft fallback used:", err);
  }

  return { ...buildFallbackDraft(ctx), usedAi: false };
}

/**
 * Memastikan pelamar dengan status "Siap Diundang" memiliki record InterviewInvitation.
 * Jika belum ada, otomatis menyusun draf undangan dengan AI.
 */
export async function ensureInvitationForApplication(applicationId: string) {
  const existing = await prisma.interviewInvitation.findUnique({
    where: { applicationId },
  });
  if (existing) return existing;

  const app = await prisma.jobApplication.findUnique({
    where: { id: applicationId },
    include: {
      job: {
        select: {
          title: true,
          company: { select: { name: true } },
        },
      },
      applicant: {
        select: { name: true },
      },
    },
  });

  if (!app) return null;

  const defaultDate = new Date(Date.now() + 2 * 24 * 60 * 60 * 1000)
    .toISOString()
    .slice(0, 10);

  const draft = await generateInvitationDraftWithAi({
    candidateName: app.applicant.name,
    roleTitle: app.job.title,
    companyName: app.job.company.name,
    matchScore: app.matchScore,
    scheduleDate: defaultDate,
    scheduleTime: "10:00 WIB",
    interviewMode: "Online",
    applicationUrl: toAbsoluteUrl("/lamaran-saya"),
  });

  return prisma.interviewInvitation.create({
    data: {
      applicationId: app.id,
      status: "Perlu Persetujuan",
      scheduleDate: defaultDate,
      scheduleTime: "10:00 WIB",
      interviewMode: "Online",
      subject: draft.subject,
      body: draft.body,
    },
  });
}
