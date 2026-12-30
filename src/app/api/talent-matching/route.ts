import { NextResponse } from "next/server";
import { getCompanyUser } from "@/lib/companySession";
import { getCompanyTalentMatches } from "@/lib/talentMatching";

/**
 * Peringkat kandidat (pelamar) perusahaan yang sedang login berdasarkan
 * kecocokan profil dengan kebutuhan lowongan, dinilai oleh Groq AI.
 * Tambahkan `?refresh=1` untuk memaksa analisis AI ulang.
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

    const refresh =
      new URL(request.url).searchParams.get("refresh") === "1";

    const data = await getCompanyTalentMatches(company.id, refresh);
    return NextResponse.json(data);
  } catch (err) {
    console.error("GET /api/talent-matching error:", err);
    return NextResponse.json(
      { error: "Gagal memuat AI Talent Matching. Coba lagi." },
      { status: 500 }
    );
  }
}
