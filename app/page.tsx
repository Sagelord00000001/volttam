import Header from "./components/Header";
import HeroSection from "./components/HeroSection";
import PropertiesSection from "./components/PropertiesSection";
import DevelopmentsSection from "./components/DevelopmentsSection";
import PaintSection from "./components/PaintSection";
import WhySection from "./components/WhySection";
import TestimonialsSection from "./components/TestimonialsSection";
import SisterSiteCallout from "./components/SisterSiteCallout";
import ContactSection from "./components/ContactSection";
import NewsletterSection from "./components/NewsletterSection";
import Footer from "./components/Footer";
import WhatsAppButton from "./components/WhatsAppButton";

export default function Home() {
  return (
    <>
      <Header />
      <main>
        <HeroSection />
        <PropertiesSection />
        <DevelopmentsSection />
        <PaintSection />
        <WhySection />
        <SisterSiteCallout variant="homes" />
        <TestimonialsSection />
        <ContactSection />
        <NewsletterSection />
      </main>
      <Footer />
      <WhatsAppButton />
    </>
  );
}
