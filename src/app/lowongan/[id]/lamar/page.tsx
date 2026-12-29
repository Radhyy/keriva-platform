import { Suspense } from "react";
import { JobApplyView } from "@/components/JobApplyView";
import { LATEST_JOBS } from "@/data/latestJobs";

async function JobApplyContent({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ from?: string }>;
}) {
  const { id } = await params;
  const { from } = await searchParams;
  const job = LATEST_JOBS.find((item) => item.id === id) ?? LATEST_JOBS[0];

  return <JobApplyView job={job} fromSource={from} />;
}

export default function LowonganApplyPage({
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
          Memuat halaman lamaran...
        </div>
      }
    >
      <JobApplyContent params={params} searchParams={searchParams} />
    </Suspense>
  );
}
