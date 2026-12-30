import { NextResponse } from "next/server";
import { getCompanyUser } from "@/lib/companySession";
import { getCompanyRecruitmentStats } from "@/lib/recruitmentStats";

/**
 * Statistik rekrutmen perusahaan yang sedang login: daftar lowongan beserta
 * seluruh lamarannya. Dipakai halaman /perusahaan/statistik-rekrutmen.
 */
export async function GET() {
  try {
    const company = await getCompanyUser();
    if (!company) {
      return NextResponse.json(
        { error: "Belum login sebagai perusahaan." },
        { status: 401 }
      );
    }

    const data = await getCompanyRecruitmentStats(company.id);
    return NextResponse.json(data);
  } catch (err) {
    console.error("GET /api/company/recruitment-stats error:", err);
    return NextResponse.json(
      { error: "Gagal memuat statistik rekrutmen. Coba lagi." },
      { status: 500 }
    );
  }
}
