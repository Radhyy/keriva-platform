import { NextResponse } from "next/server";
import { INDONESIAN_UNIVERSITIES_FALLBACK } from "@/data/educationOptions";

type HipolabsUniversity = {
  name: string;
  country: string;
};

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const q = (searchParams.get("q") ?? "").trim();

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

      const lowerQ = q.toLowerCase();
      const fallbackMatches = INDONESIAN_UNIVERSITIES_FALLBACK.filter((name) =>
        !lowerQ ? true : name.toLowerCase().includes(lowerQ)
      );

      const merged = Array.from(new Set([...fallbackMatches, ...apiNames])).slice(
        0,
        40
      );

      return NextResponse.json({ universities: merged });
    }
  } catch {
    // Fallback to local list if external API is unreachable or times out
  }

  const lowerQ = q.toLowerCase();
  const filtered = INDONESIAN_UNIVERSITIES_FALLBACK.filter((name) =>
    !lowerQ ? true : name.toLowerCase().includes(lowerQ)
  ).slice(0, 40);

  return NextResponse.json({ universities: filtered });
}
