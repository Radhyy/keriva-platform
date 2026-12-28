import { CareerHighlightSection } from "@/components/CareerHighlightSection";
import { CareerStepsSection } from "@/components/CareerStepsSection";
import { Footer } from "@/components/Footer";
import { HeroSection } from "@/components/HeroSection";
import { JobSearchSection } from "@/components/JobSearchSection";
import { Navbar } from "@/components/Navbar";

export default function Home() {
  return (
    <div className="min-h-screen bg-white text-slate-900">
      <Navbar />
      <main>
        <HeroSection />
        <JobSearchSection />
        <CareerHighlightSection />
        <CareerStepsSection />
      </main>
      <Footer />
    </div>
  );
}
