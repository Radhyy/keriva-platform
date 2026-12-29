import { NextResponse } from "next/server";
import { groqChatJson } from "@/lib/groq";

export type DecomposedRolePayload = {
  id: string;
  title: string;
  summary: string;
  estimatedSalary?: string;
  responsibilities: string[];
  qualifications: string[];
};

export type ScreeningQuestionPayload = {
  id: string;
  question: string;
  importance: "Wajib" | "Nilai Tambah";
  answerType: "Teks Singkat" | "Angka / Gaji" | "Pilihan";
  expectedAnswer: string;
};

type DecomposeClassification = {
  suggestedTitle?: string;
  suggestedLocation?: string;
  workplaceOption?: string;
  workType?: string;
  payType?: string;
  payMin?: string;
  payMax?: string;
};

type DecomposeApiResult = {
  classification?: DecomposeClassification;
  roles?: Array<{
    title?: string;
    summary?: string;
    estimatedSalary?: string;
    responsibilities?: string[];
    qualifications?: string[];
  }>;
  questions?: Array<{
    question?: string;
    importance?: string;
    answerType?: string;
    expectedAnswer?: string;
  }>;
};

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Permintaan JSON tidak valid." },
      { status: 400 }
    );
  }

  const { prompt, jobTitle, location } = (body ?? {}) as Record<
    string,
    unknown
  >;
  const promptText = typeof prompt === "string" ? prompt.trim() : "";
  const titleText = typeof jobTitle === "string" ? jobTitle.trim() : "";
  const locationText = typeof location === "string" ? location.trim() : "";

  if (!promptText && !titleText) {
    return NextResponse.json(
      { error: "Deskripsi kebutuhan proyek atau posisi wajib diisi." },
      { status: 400 }
    );
  }

  try {
    const userContent = [
      titleText ? `Judul Proyek/Posisi: ${titleText}` : "",
      locationText ? `Lokasi: ${locationText}` : "",
      `Kebutuhan Industri:\n${promptText || titleText}`,
    ]
      .filter(Boolean)
      .join("\n");

    const { data, keyIndexUsed } = await groqChatJson<DecomposeApiResult>({
      messages: [
        {
          role: "system",
          content: `Kamu adalah AI Job Decomposer untuk platform rekrutmen Keriva di Indonesia.
Tugasmu adalah membaca deskripsi kebutuhan proyek/tim dari industri, lalu memecahnya menjadi posisi pekerjaan (role) yang spesifik dan terstruktur dalam bahasa Indonesia yang profesional.

Balas HANYA dalam format JSON valid dengan struktur persis seperti ini:
{
  "classification": {
    "suggestedTitle": "Judul lowongan singkat jika belum diisi",
    "suggestedLocation": "Lokasi dari prompt jika ada, atau Indonesia",
    "workplaceOption": "On-site | Hybrid | Remote",
    "workType": "Full-time | Paruh waktu | Kontrak | Temporer",
    "payType": "Bulanan | Tahunan | Per jam",
    "payMin": "Angka gaji minimum IDR tanpa titik/huruf, misal 6000000",
    "payMax": "Angka gaji maksimum IDR tanpa titik/huruf, misal 12000000"
  },
  "roles": [
    {
      "title": "Nama Posisi",
      "summary": "Ringkasan peran 1 kalimat.",
      "estimatedSalary": "Rp 6.000.000 – Rp 10.000.000 / bulan",
      "responsibilities": ["Tanggung jawab 1", "Tanggung jawab 2", "Tanggung jawab 3"],
      "qualifications": ["Kualifikasi 1", "Kualifikasi 2", "Kualifikasi 3"]
    }
  ],
  "questions": [
    {
      "question": "Pertanyaan penyaringan relevan yang wajib/perlu dijawab pelamar sebelum melamar",
      "importance": "Wajib | Nilai Tambah",
      "answerType": "Teks Singkat | Angka / Gaji | Pilihan",
      "expectedAnswer": "Kriteria jawaban ideal, misal: Minimal 1 tahun pengalaman"
    }
  ]
}
Hasilkan:
- TEPAT 1 role jika input hanya menyebutkan satu posisi spesifik (atau jika kebutuhan proyek tidak diisi dan hanya judul posisi yang diberikan).
- 2 hingga 6 role yang relevan jika deskripsi kebutuhan menjelaskan proyek/tim multi-posisi (misalnya butuh frontend, backend, UI/UX, dll).
Serta 3 hingga 5 pertanyaan pelamar yang paling relevan dengan kebutuhan yang dijelaskan.`,
        },
        {
          role: "user",
          content: userContent,
        },
      ],
    });

    const roles: DecomposedRolePayload[] = (data.roles ?? [])
      .filter((r) => r?.title)
      .map((r, idx) => ({
        id: `role-${Date.now()}-${idx}`,
        title: String(r.title).trim(),
        summary: String(r.summary ?? "").trim(),
        estimatedSalary: String(
          r.estimatedSalary ?? "Rp 5.000.000 – Rp 9.000.000 / bulan"
        ).trim(),
        responsibilities: Array.isArray(r.responsibilities)
          ? r.responsibilities.map(String).filter(Boolean)
          : [],
        qualifications: Array.isArray(r.qualifications)
          ? r.qualifications.map(String).filter(Boolean)
          : [],
      }));

    const questions: ScreeningQuestionPayload[] = (data.questions ?? [])
      .filter((q) => q?.question)
      .map((q, idx) => ({
        id: `q-${Date.now()}-${idx}`,
        question: String(q.question).trim(),
        importance: q.importance === "Nilai Tambah" ? "Nilai Tambah" : "Wajib",
        answerType:
          q.answerType === "Angka / Gaji" || q.answerType === "Pilihan"
            ? q.answerType
            : "Teks Singkat",
        expectedAnswer: String(q.expectedAnswer ?? "").trim(),
      }));

    if (roles.length === 0) {
      return NextResponse.json(
        { error: "AI tidak menghasilkan role. Coba perjelas kebutuhanmu." },
        { status: 502 }
      );
    }

    return NextResponse.json({
      roles,
      questions,
      classification: data.classification ?? null,
      keyIndexUsed,
    });
  } catch (error) {
    console.error("[api/jobs/decompose]", error);
    return NextResponse.json(
      { error: "Gagal memproses AI Job Decomposer. Coba lagi." },
      { status: 500 }
    );
  }
}
