import { Suspense } from "react";
import { JobDetailView } from "@/components/JobDetailView";
import { LATEST_JOBS } from "@/data/latestJobs";

async function JobDetailContent({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ from?: string }>;
}) {
  const { id } = await params;
  const { from } = await searchParams;
  const job = LATEST_JOBS.find((item) => item.id === id) ?? LATEST_JOBS[0];

  return <JobDetailView job={job} fromSource={from} />;
}

export default function LowonganDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ from?: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-slate-50/70 p-10 text-sm text-slate-500">
          Memuat detail lowongan...
        </div>
      }
    >
      <JobDetailContent params={params} searchParams={searchParams} />
    </Suspense>
  );
}
