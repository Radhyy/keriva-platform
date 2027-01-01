import { Suspense } from "react";
import { CandidateDetailView } from "@/components/CandidateDetailView";
import { KerivaLoader } from "@/components/KerivaLoader";
import { INITIAL_COMPANY_CANDIDATES } from "@/data/companyCandidates";

async function CandidateDetailContent({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const legacyCandidate = INITIAL_COMPANY_CANDIDATES.find((c) => c.id === id);

  return (
    <CandidateDetailView
      applicationId={id}
      initialCandidate={legacyCandidate}
    />
  );
}

export default function CandidateDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-slate-50/70 p-10">
          <KerivaLoader label="Memuat profil pelamar..." />
        </div>
      }
    >
      <CandidateDetailContent params={params} />
    </Suspense>
  );
}
