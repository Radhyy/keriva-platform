import Link from "next/link";
import { Footer } from "@/components/Footer";
import { MyApplicationsView } from "@/components/MyApplicationsView";
import { Navbar } from "@/components/Navbar";

export default function LamaranSayaPage() {
  return (
    <div className="min-h-screen bg-[#f6f9ff] text-slate-900">
      <Navbar />
      <main className="mx-auto max-w-6xl px-4 pt-28 pb-16 sm:px-6 lg:px-8">
        <div className="mb-5 flex items-center gap-2 text-xs font-medium text-slate-500">
          <Link href="/profil" className="hover:text-blue-600">
            Profil Saya
          </Link>
          <span>/</span>
          <span className="font-semibold text-slate-900">Lamaran Saya</span>
        </div>

        <MyApplicationsView />
      </main>
      <Footer />
    </div>
  );
}
