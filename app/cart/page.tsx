import type { Metadata } from "next";
import Header from "@/app/components/Header";
import Footer from "@/app/components/Footer";
import CartClient from "@/app/components/CartClient";
import { APEX_URL } from "@/lib/site";

export const metadata: Metadata = {
  title: "Your Cart",
  description: "Review your paint selections and request a quote in one go.",
  alternates: { canonical: `${APEX_URL}/cart` },
  robots: { index: false, follow: true },
};

export default function CartPage() {
  return (
    <>
      <Header />
      <main>
        <div style={{ background: "var(--surface)", borderBottom: "1px solid var(--line)" }}>
          <div style={{ maxWidth: 1240, margin: "0 auto", padding: "clamp(40px,6vw,72px) clamp(20px,4vw,40px)" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 14 }}>
              <span style={{ width: 22, height: 1.5, background: "var(--gold)" }} />
              <span style={{ font: "600 11px var(--font-grotesk)", letterSpacing: ".26em", color: "var(--green)" }}>VOLTTAM PAINT</span>
            </div>
            <h1 style={{ margin: 0, font: "800 clamp(30px,4.6vw,52px)/1.04 var(--font-jakarta)", letterSpacing: "-.02em", color: "var(--ink)" }}>
              Review your order.
            </h1>
            <p style={{ margin: "14px 0 0", font: "500 clamp(15px,1.5vw,17px)/1.6 var(--font-jakarta)", color: "var(--body)", maxWidth: 480 }}>
              Adjust quantities, then send everything to our team as a single quote request.
            </p>
          </div>
        </div>
        <CartClient />
      </main>
      <Footer />
    </>
  );
}