import Header from "@/components/Header";
import HeroSection from "@/components/HeroSection";
import WhyChooseSection from "@/components/WhyChooseSection";
import ServicesSection from "@/components/ServicesSection";
import AIFeaturesSection from "@/components/AIFeaturesSection";
import WorkProcessSection from "@/components/WorkProcessSection";
import PortfolioSection from "@/components/PortfolioSection";
import PricingSection from "@/components/PricingSection";
import TestimonialsSection from "@/components/TestimonialsSection";
import FAQSection from "@/components/FAQSection";
import Footer from "@/components/Footer";
import { DynamicSEO } from "@/components/seo/DynamicSEO";
import { StructuredData } from "@/components/seo/StructuredData";

const Index = () => {
  return (
    <>
      <DynamicSEO />
      <StructuredData type="organization" />
      <StructuredData type="website" />
      <div className="min-h-screen">
        <Header />
        <main>
          <HeroSection />
          <WhyChooseSection />
          <ServicesSection />
          <AIFeaturesSection />
          <WorkProcessSection />
          <PortfolioSection />
          <PricingSection />
          <TestimonialsSection />
          <FAQSection />
        </main>
        <Footer />
      </div>
    </>
  );
};

export default Index;
