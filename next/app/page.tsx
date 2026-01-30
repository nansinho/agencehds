import { HeroSection } from "@/components/sections/hero-section"
import { WhyChooseSection } from "@/components/sections/why-choose-section"
import { ServicesSection } from "@/components/sections/services-section"
import { PricingSection } from "@/components/sections/pricing-section"
import { FAQSection } from "@/components/sections/faq-section"

export default function HomePage() {
  return (
    <>
      <HeroSection />
      <WhyChooseSection />
      <ServicesSection />
      <PricingSection />
      <FAQSection />
    </>
  )
}
