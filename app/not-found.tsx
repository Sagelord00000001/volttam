import type { Metadata } from "next";
import Link from "next/link";
import Header from "@/app/components/Header";
import Footer from "@/app/components/Footer";

export const metadata: Metadata = {
  title: "Page Not Found",
  robots: { index: false, follow: true },
};

export default function NotFound() {
  return (
    <>
      <Header />
      <main style={{ minHeight: "60vh", display: "flex", alignItems: "center", justifyContent: "center" }}>
        <div style={{ textAlign: "center", padding: "clamp(60px,8vw,100px) clamp(20px,4vw,40px)" }}>
          <div style={{ font: "800 clamp(72px,12vw,140px)/1 var(--font-jakarta)", color: "var(--gold)", opacity: 0.18, letterSpacing: "-.04em" }}>
            404
          </div>
          <h1 style={{ margin: "-20px 0 0", font: "800 clamp(26px,3.8vw,42px)/1.1 var(--font-jakarta)", letterSpacing: "-.02em", color: "var(--ink)" }}>
            Page not found.
          </h1>
          <p style={{ margin: "16px auto 32px", font: "500 16px/1.6 var(--font-jakarta)", color: "var(--body)", maxWidth: 420 }}>
            The page you&apos;re looking for doesn&apos;t exist or may have moved. Try one of the links below.
          </p>
          <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: 12 }}>
            <Link href="/" style={{ padding: "14px 26px", borderRadius: 14, background: "var(--green-deep)", color: "#fff", font: "700 15px var(--font-jakarta)" }}>
              Go Home
            </Link>
            <Link href="/properties" style={{ padding: "14px 26px", borderRadius: 14, background: "#fff", border: "1px solid var(--line)", color: "var(--ink)", font: "700 15px var(--font-jakarta)" }}>
              View Properties
            </Link>
            <Link href="/contact" style={{ padding: "14px 26px", borderRadius: 14, background: "#fff", border: "1px solid var(--line)", color: "var(--ink)", font: "700 15px var(--font-jakarta)" }}>
              Contact Us
            </Link>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
