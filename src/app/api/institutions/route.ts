import { NextResponse } from "next/server";
import {
  INDONESIAN_SCHOOLS_FALLBACK,
  INDONESIAN_UNIVERSITIES_FALLBACK,
} from "@/data/educationOptions";

type HipolabsUniversity = {
  name: string;
};

type SekolahIndonesiaResponse = {
  dataSekolah?: Array<{
    sekolah?: string;
    kabupaten_kota?: string;
  }>;
};

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const q = (searchParams.get("q") ?? "").trim();
  const type = searchParams.get("type") === "school" ? "school" : "university";
  const lowerQ = q.toLowerCase();

  if (type === "school") {
    try {
      const endpoint = q
        ? `https://api-sekolah-indonesia.vercel.app/sekolah/s?sekolah=${encodeURIComponent(q)}&perPage=30`
        : "https://api-sekolah-indonesia.vercel.app/sekolah?bentuk=SMK&perPage=20";

      const res = await fetch(endpoint, {
        signal: AbortSignal.timeout(4000),
        next: { revalidate: 86400 },
      });

      if (res.ok) {
        const data = (await res.json()) as SekolahIndonesiaResponse;
        const apiSchools = (data.dataSekolah ?? [])
          .filter((item) => {
            const name = item.sekolah?.toUpperCase() ?? "";
            return (
              name.includes("SMA") ||
              name.includes("SMK") ||
              name.includes("MA ") ||
              name.startsWith("MA")
            );
          })
          .map((item) =>
            item.kabupaten_kota
              ? `${item.sekolah} (${item.kabupaten_kota})`
              : (item.sekolah ?? "")
          )
          .filter(Boolean);

        const fallbackMatches = INDONESIAN_SCHOOLS_FALLBACK.filter((name) =>
          !lowerQ ? true : name.toLowerCase().includes(lowerQ)
        );

        const merged = Array.from(
          new Set([...fallbackMatches, ...apiSchools])
        ).slice(0, 40);

        return NextResponse.json({ institutions: merged });
      }
    } catch {
      // Fallback to local SMA/SMK list
    }

    const filtered = INDONESIAN_SCHOOLS_FALLBACK.filter((name) =>
      !lowerQ ? true : name.toLowerCase().includes(lowerQ)
    ).slice(0, 40);

    return NextResponse.json({ institutions: filtered });
  }

  try {
    const endpoint = q
      ? `http://universities.hipolabs.com/search?name=${encodeURIComponent(q)}&country=Indonesia`
      : "http://universities.hipolabs.com/search?country=Indonesia";

    const res = await fetch(endpoint, {
      signal: AbortSignal.timeout(4000),
      next: { revalidate: 86400 },
    });

    if (res.ok) {
      const data = (await res.json()) as HipolabsUniversity[];
      const apiNames = data.map((item) => item.name).filter(Boolean);

      const fallbackMatches = INDONESIAN_UNIVERSITIES_FALLBACK.filter((name) =>
        !lowerQ ? true : name.toLowerCase().includes(lowerQ)
      );

      const merged = Array.from(
        new Set([...fallbackMatches, ...apiNames])
      ).slice(0, 40);

      return NextResponse.json({ institutions: merged });
    }
  } catch {
    // Fallback to local university list
  }

  const filtered = INDONESIAN_UNIVERSITIES_FALLBACK.filter((name) =>
    !lowerQ ? true : name.toLowerCase().includes(lowerQ)
  ).slice(0, 40);

  return NextResponse.json({ institutions: filtered });
}
