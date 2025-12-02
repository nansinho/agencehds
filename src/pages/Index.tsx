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
import FloatingButton from "@/components/FloatingButton";
import { AIChatbot } from "@/components/client/AIChatbot";
import { UniversalSEO } from "@/components/seo/UniversalSEO";
import { StructuredData } from "@/components/seo/StructuredData";

const Index = () => {
  return (
    <>
      <UniversalSEO 
        title="Agence HDS - Création de Sites Web avec IA | WordPress & E-Commerce"
        description="Agence de développement web experte en création de sites internet, applications web et solutions digitales sur mesure. Expertise WordPress, React et technologies modernes avec IA."
      />
      <StructuredData type="organization" />
      <StructuredData type="website" />
      <StructuredData type="professionalService" />
      <div className="min-h-screen">
        <Header />
        <main>
          <h1 className="sr-only">Agence HDS - Création de Sites Web avec Intelligence Artificielle</h1>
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
        <FloatingButton />
        <AIChatbot />
      </div>
    </>
  );
};

export default Index;
