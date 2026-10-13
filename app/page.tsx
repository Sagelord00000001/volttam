import type { Metadata } from "next";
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
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Premium Real Estate & Paint in Lagos | Volttam",
  description:
    "Volttam builds landmark residential properties and manufactures premium paint in Lagos, Nigeria. Lekki, Ikoyi and Victoria Island homes finished to an uncompromising standard.",
  path: "/",
});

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
