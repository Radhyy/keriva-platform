import { Suspense } from "react";
import { notFound } from "next/navigation";
import { KerivaLoader } from "@/components/KerivaLoader";
import { PublicProfileView } from "@/components/PublicProfileView";
import { getPublicProfileById } from "@/lib/publicProfiles";

async function PublicProfileContent({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const profile = await getPublicProfileById(id);
  if (!profile) notFound();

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
        <div className="flex min-h-screen items-center justify-center bg-slate-50/70 p-10">
          <KerivaLoader label="Memuat profil publik..." />
        </div>
      }
    >
      <PublicProfileContent params={params} />
    </Suspense>
  );
}
