import { NextResponse } from "next/server";
import { groqChatJson } from "@/lib/groq";
import type { DecomposedRolePayload } from "../route";

type ReviseApiResult = {
  roles?: Array<{
    title?: string;
    summary?: string;
    responsibilities?: string[];
    qualifications?: string[];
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

  const { roles, revisionPrompt } = (body ?? {}) as Record<string, unknown>;
  const instruction =
    typeof revisionPrompt === "string" ? revisionPrompt.trim() : "";

  if (!instruction) {
    return NextResponse.json(
      { error: "Instruksi revisi wajib diisi." },
      { status: 400 }
    );
  }

  const currentRoles = Array.isArray(roles) ? roles : [];

  try {
    const { data, keyIndexUsed } = await groqChatJson<ReviseApiResult>({
      messages: [
        {
          role: "system",
          content: `Kamu adalah AI Job Decomposer untuk platform rekrutmen Keriva di Indonesia.
Kamu akan menerima daftar role saat ini dalam format JSON dan instruksi revisi dari pihak industri.
Terapkan revisi yang diminta (menambah role, menghapus role, atau mengubah deskripsi/tanggung jawab/kualifikasi) dan pertahankan role lain yang tidak diminta diubah.

Balas HANYA dalam format JSON valid:
{
  "roles": [
    {
      "title": "Nama Posisi",
      "summary": "Ringkasan peran 1 kalimat.",
      "responsibilities": ["Tanggung jawab 1", "Tanggung jawab 2"],
      "qualifications": ["Kualifikasi 1", "Kualifikasi 2"]
    }
  ]
}`,
        },
        {
          role: "user",
          content: `Role saat ini:\n${JSON.stringify(currentRoles, null, 2)}\n\nInstruksi revisi:\n${instruction}`,
        },
      ],
    });

    const updatedRoles: DecomposedRolePayload[] = (data.roles ?? [])
      .filter((r) => r?.title)
      .map((r, idx) => ({
        id: `role-${Date.now()}-${idx}`,
        title: String(r.title).trim(),
        summary: String(r.summary ?? "").trim(),
        responsibilities: Array.isArray(r.responsibilities)
          ? r.responsibilities.map(String).filter(Boolean)
          : [],
        qualifications: Array.isArray(r.qualifications)
          ? r.qualifications.map(String).filter(Boolean)
          : [],
      }));

    if (updatedRoles.length === 0) {
      return NextResponse.json(
        { error: "AI gagal merevisi daftar role. Coba lagi." },
        { status: 502 }
      );
    }

    return NextResponse.json({ roles: updatedRoles, keyIndexUsed });
  } catch (error) {
    console.error("[api/jobs/decompose/revise]", error);
    return NextResponse.json(
      { error: "Gagal memproses revisi AI. Coba lagi." },
      { status: 500 }
    );
  }
}
