import Header from "./components/Header";
import HeroSection from "./components/HeroSection";
import PropertiesSection from "./components/PropertiesSection";
import DevelopmentsSection from "./components/DevelopmentsSection";
import PaintSection from "./components/PaintSection";
import WhySection from "./components/WhySection";
import ContactSection from "./components/ContactSection";
import Footer from "./components/Footer";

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
        <ContactSection />
      </main>
      <Footer />
    </>
  );
}
