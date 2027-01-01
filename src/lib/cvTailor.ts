import { groqChatJson } from "@/lib/groq";
import type {
  CertificationItem,
  CvTailored,
  ProfileData,
  ProjectItem,
} from "@/lib/profileStore";

/**
 * AI CV Agent (server).
 * -------------------------------------------------
 * Menyesuaikan isi CV dengan posisi & perusahaan tujuan:
 * - menulis ulang ringkasan profesional agar sejalan dengan posisi tujuan,
 * - memilih & mengurutkan keahlian yang relevan,
 * - memilih lisensi/sertifikasi yang sejalan,
 * - memilih maksimal 3 proyek terbaik yang paling relevan.
 *
 * AI dilarang mengarang data: seluruh nilai hanya boleh diambil dari data
 * profil pengguna yang dikirim. Bila AI gagal, pemanggil memakai data mentah.
 */

const SYSTEM_PROMPT = `Kamu adalah "AI CV Agent" Keriva. Tugasmu menyesuaikan isi CV berstandar ATS berdasarkan POSISI TUJUAN dan PERUSAHAAN TUJUAN.

Aturan wajib:
- Jangan mengarang data apa pun. Hanya gunakan data yang tersedia pada pesan pengguna.
- Balas HANYA dengan satu objek JSON valid, tanpa penjelasan tambahan.

Struktur balasan JSON:
{
  "summary": "3-4 kalimat ringkasan profesional berbahasa Indonesia yang menonjolkan pengalaman, keahlian, dan pencapaian paling relevan dengan posisi tujuan. Boleh menyebut posisi tujuan. Ringkas, tanpa klaim palsu.",
  "skills": ["Keahlian yang PALING sejalan dengan posisi tujuan, diurutkan dari yang paling relevan. Gunakan HANYA teks yang ada pada data 'keahlian'. Jika tidak ada yang relevan, kembalikan array kosong."],
  "certificationIds": ["id lisensi/sertifikasi yang sejalan dengan posisi tujuan, diurutkan dari yang paling relevan. Gunakan HANYA id dari data 'lisensi'. Jika tidak ada yang sejalan, kembalikan array kosong."],
  "projectIds": ["Maksimal 3 id proyek PALING relevan dan paling kuat untuk posisi tujuan, diurutkan dari yang terbaik. Gunakan HANYA id dari data 'proyek'. Jika tidak ada proyek, kembalikan array kosong."]
}`;

type TailorResponse = {
  summary?: unknown;
  skills?: unknown;
  certificationIds?: unknown;
  projectIds?: unknown;
};

/** Kembalikan array string bila nilai berupa array, atau null bila bukan. */
function asStringArray(value: unknown): string[] | null {
  if (!Array.isArray(value)) return null;
  return value
    .filter((item): item is string => typeof item === "string")
    .map((item) => item.trim())
    .filter(Boolean);
}

function dedupe(values: string[]): string[] {
  const seen = new Set<string>();
  const result: string[] = [];
  for (const value of values) {
    const key = value.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    result.push(value);
  }
  return result;
}

/** Cocokkan nama keahlian balikan AI dengan nama asli pada profil. */
function matchSkill(profile: ProfileData, name: string): string | null {
  const target = name.toLowerCase();
  const found = profile.skills.find(
    (skill) => skill.name.trim().toLowerCase() === target
  );
  return found ? found.name : null;
}

export async function tailorCvForRole(
  profile: ProfileData,
  target: { targetRole: string; targetCompany?: string }
): Promise<CvTailored | null> {
  const targetRole = target.targetRole.trim();
  if (!targetRole) return null;

  const hasContent =
    profile.skills.length > 0 ||
    profile.certifications.length > 0 ||
    profile.projects.length > 0 ||
    profile.careers.length > 0 ||
    Boolean(profile.summary.trim());
  if (!hasContent) return null;

  const payload = {
    posisiTujuan: targetRole,
    perusahaanTujuan: target.targetCompany?.trim() || "",
    headlineSaatIni: profile.personal.headline,
    ringkasanSaatIni: profile.summary,
    pengalaman: profile.careers.map((career) => ({
      posisi: career.role,
      perusahaan: career.company,
      periode: career.period,
      deskripsi: career.description,
    })),
    keahlian: profile.skills.map((skill) => skill.name),
    lisensi: profile.certifications.map((cert) => ({
      id: cert.id,
      nama: cert.title,
      penerbit: cert.issuer,
      tahun: cert.year,
    })),
    proyek: profile.projects.map((project) => ({
      id: project.id,
      judul: project.title,
      stack: project.stack,
      ringkasan: project.summary,
    })),
  };

  const { data } = await groqChatJson<TailorResponse>({
    messages: [
      { role: "system", content: SYSTEM_PROMPT },
      { role: "user", content: JSON.stringify(payload) },
    ],
    temperature: 0.4,
  });

  const summary = typeof data.summary === "string" ? data.summary.trim() : "";

  const rawSkills = asStringArray(data.skills);
  const skills = rawSkills
    ? dedupe(
        rawSkills
          .map((name) => matchSkill(profile, name))
          .filter((name): name is string => Boolean(name))
      )
    : profile.skills.map((skill) => skill.name);

  const rawCertIds = asStringArray(data.certificationIds);
  const certifications: CertificationItem[] = rawCertIds
    ? rawCertIds
        .map((id) => profile.certifications.find((cert) => cert.id === id))
        .filter((cert): cert is CertificationItem => Boolean(cert))
    : profile.certifications;

  const rawProjectIds = asStringArray(data.projectIds);
  const projects: ProjectItem[] = (
    rawProjectIds
      ? rawProjectIds
          .map((id) => profile.projects.find((project) => project.id === id))
          .filter((project): project is ProjectItem => Boolean(project))
      : profile.projects
  ).slice(0, 3);

  return { summary, skills, certifications, projects };
}
