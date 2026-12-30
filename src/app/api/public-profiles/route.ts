import { NextResponse } from "next/server";
import { getPublicProfiles } from "@/lib/publicProfiles";

/** Daftar profil talenta publik (data asli), diurutkan dari paling lengkap. */
export async function GET() {
  try {
    const profiles = await getPublicProfiles();
    return NextResponse.json({ profiles });
  } catch (error) {
    console.error("GET /api/public-profiles error:", error);
    return NextResponse.json(
      { error: "Gagal memuat profil publik." },
      { status: 500 }
    );
  }
}
