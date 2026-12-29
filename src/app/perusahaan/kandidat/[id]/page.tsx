import { Suspense } from "react";
import { CandidateDetailView } from "@/components/CandidateDetailView";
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
        <div className="min-h-screen bg-slate-50/70 p-10 text-sm text-slate-500">
          Memuat profil pelamar...
        </div>
      }
    >
      <CandidateDetailContent params={params} />
    </Suspense>
  );
}
