import { Suspense } from "react";
import EditJobView from "@/components/EditJobView";

async function EditJobContent({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <EditJobView jobId={id} />;
}

export default function EditLowonganPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-slate-50/70 p-10 text-sm text-slate-500">
          Memuat halaman edit lowongan...
        </div>
      }
    >
      <EditJobContent params={params} />
    </Suspense>
  );
}
