import { CandidateDetailView } from "@/components/CandidateDetailView";
import { INITIAL_COMPANY_CANDIDATES } from "@/data/companyCandidates";

export function generateStaticParams() {
  return INITIAL_COMPANY_CANDIDATES.map((candidate) => ({
    id: candidate.id,
  }));
}

export default async function CandidateDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const candidate =
    INITIAL_COMPANY_CANDIDATES.find((c) => c.id === id) ??
    INITIAL_COMPANY_CANDIDATES[0];

  return <CandidateDetailView candidate={candidate} />;
}
