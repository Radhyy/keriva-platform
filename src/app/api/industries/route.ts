import { NextResponse } from "next/server";
import { listIndustryCompanies } from "@/lib/industryDirectory";

/**
 * Direktori perusahaan publik (tanpa login) dari tabel CompanyProfile.
 * Dipakai halaman /cari-industri.
 */
export async function GET() {
  try {
    const data = await listIndustryCompanies();
    return NextResponse.json(data);
  } catch (error) {
    console.error("[industries GET]", error);
    return NextResponse.json(
      { error: "Gagal memuat data industri." },
      { status: 500 }
    );
  }
}
