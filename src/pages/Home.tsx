import { Navbar } from "@/components/Navbar";
import { HeroSlider } from "@/components/HeroSlider";
import { BenefitsSection } from "@/components/BenefitsSection";
import { CategoriesSection } from "@/components/CategoriesSection";
import { BestSellingSection } from "@/components/BestSellingSection";
import { FaqsSection } from "@/components/FaqsSection";
import { NewsletterSection } from "@/components/NewsletterSection";
import { Footer } from "@/components/Footer";

export default function Home() {
  return (
    <div className="min-h-screen bg-background text-foreground font-sans">
      <Navbar />
      <HeroSlider />
      <BenefitsSection />
      <CategoriesSection />
      <BestSellingSection />
      <FaqsSection />
      <NewsletterSection />
      <Footer />
    </div>
  );
}
