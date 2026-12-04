import "./journal.css";
import Header from "@/app/components/Header";
import Footer from "@/app/components/Footer";

/**
 * Shared public shell for every Journal route. Header and Footer are mounted
 * here once so individual pages contain only editorial content.
 *
 * GTM is intentionally not mounted here: the ad tag is scoped to the
 * /paint-projects landing page only.
 */
export default function JournalLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Header />
      <main>{children}</main>
      <Footer />
    </>
  );
}
