import { Suspense } from "react";
import { PublicProfileView } from "@/components/PublicProfileView";
import { PUBLIC_PROFILES } from "@/data/publicProfiles";

async function PublicProfileContent({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const profile =
    PUBLIC_PROFILES.find((p) => p.id === id) ?? PUBLIC_PROFILES[0];

  return <PublicProfileView profile={profile} />;
}

export default function CariProfilDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-slate-50/70 p-10 text-sm text-slate-500">
          Memuat profil publik...
        </div>
      }
    >
      <PublicProfileContent params={params} />
    </Suspense>
  );
}
