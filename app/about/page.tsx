import type { Metadata } from "next";
import Link from "next/link";
import Header from "@/app/components/Header";
import Footer from "@/app/components/Footer";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "About Us",
  description:
    "Volttam was founded on one conviction: the materials you build with and the surfaces you finish with should be held to the same standard. Landmark Lagos homes and premium paint, from one integrated brand.",
  path: "/about",
});

const features = [
  {
    title: "Built Strong",
    icon: "🏗",
    desc: "Every Volttam development is engineered from the ground up with structural integrity at the core. We use premium materials, independent inspectors, and a zero-compromise approach to every slab, column and beam.",
  },
  {
    title: "Premium Quality",
    icon: "✦",
    desc: "Our paint products and our properties are subject to the same uncompromising quality standard. We do not cut corners — in formulation or in construction.",
  },
  {
    title: "Sustainable Growth",
    icon: "🌿",
    desc: "We build communities, not just buildings. Each Volttam development is designed to endure and appreciate — serving the families and businesses that occupy them for generations.",
  },
  {
    title: "Customer First",
    icon: "🤝",
    desc: "From first enquiry to handover and beyond, our clients have a dedicated point of contact. We are available, transparent, and accountable — always.",
  },
];

export default function AboutPage() {
  return (
    <>
      <Header />
      <main>
        {/* Hero */}
        <div style={{ background: "linear-gradient(135deg,var(--green-deep) 0%,#16542f 55%,var(--green) 100%)", color: "#fff" }}>
          <div style={{ maxWidth: 1240, margin: "0 auto", padding: "clamp(70px,9vw,110px) clamp(20px,4vw,40px) clamp(50px,6vw,80px)" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 14 }}>
              <span style={{ width: 22, height: 1.5, background: "var(--gold)" }} />
              <span style={{ font: "600 11px var(--font-grotesk)", letterSpacing: ".26em", color: "var(--gold-lt)" }}>WHY VOLTTAM</span>
            </div>
            <h1 style={{ margin: 0, font: "800 clamp(34px,5.5vw,64px)/1.02 var(--font-jakarta)", letterSpacing: "-.03em", color: "#fff", maxWidth: 720 }}>
              Two strengths. One standard.
            </h1>
            <p style={{ margin: "20px 0 0", font: "500 clamp(15px,1.5vw,18px)/1.65 var(--font-jakarta)", color: "rgba(255,255,255,.78)", maxWidth: 540 }}>
              Premium paint solutions and landmark real estate — under one trusted brand, held to one uncompromising standard.
            </p>
          </div>
        </div>

        {/* Story */}
        <div style={{ maxWidth: 1240, margin: "0 auto", padding: "clamp(56px,7vw,90px) clamp(20px,4vw,40px)" }}>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "clamp(36px,5vw,72px)", alignItems: "center" }}>
            <div style={{ flex: "1 1 380px", minWidth: 300 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 14 }}>
                <span style={{ width: 22, height: 1.5, background: "var(--gold)" }} />
                <span style={{ font: "600 11px var(--font-grotesk)", letterSpacing: ".26em", color: "var(--green)" }}>OUR STORY</span>
              </div>
              <h2 style={{ margin: 0, font: "800 clamp(26px,3.4vw,40px)/1.08 var(--font-jakarta)", letterSpacing: "-.02em", color: "var(--ink)" }}>
                Founded on one conviction.
              </h2>
              <p style={{ margin: "18px 0 0", font: "500 16px/1.7 var(--font-jakarta)", color: "var(--body)" }}>
                Volttam was founded with a single conviction: that the materials you build with and the surfaces you finish with should be held to the same uncompromising standard. We started in the Nigerian paint market, formulating products that perform in the demanding West African climate. We then applied that same engineering discipline to real estate — developing landmark homes across Lagos that we paint ourselves, with our own products.
              </p>
              <p style={{ margin: "14px 0 0", font: "500 16px/1.7 var(--font-jakarta)", color: "var(--body)" }}>
                The result is an integrated brand that guarantees quality from foundation to finish — because we control both.
              </p>
            </div>

            {/* Stats */}
            <div style={{ flex: "1 1 280px", minWidth: 260, display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
              {[
                { val: "8+", label: "Years of excellence" },
                { val: "50K+", label: "Satisfied clients" },
                { val: "120+", label: "Homes delivered" },
                { val: "4", label: "Premium finishes" },
              ].map(({ val, label }) => (
                <div key={label} style={{ background: "var(--surface)", border: "1px solid var(--line)", borderRadius: 18, padding: "24px 20px" }}>
                  <div style={{ font: "800 32px var(--font-jakarta)", color: "var(--ink)", lineHeight: 1 }}>{val}</div>
                  <div style={{ font: "500 13px/1.4 var(--font-jakarta)", color: "var(--body)", marginTop: 8 }}>{label}</div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Features */}
        <div style={{ background: "var(--surface)", borderTop: "1px solid var(--line)" }}>
          <div style={{ maxWidth: 1240, margin: "0 auto", padding: "clamp(56px,7vw,90px) clamp(20px,4vw,40px)" }}>
            <div style={{ textAlign: "center", marginBottom: "clamp(36px,5vw,56px)" }}>
              <h2 style={{ margin: 0, font: "800 clamp(26px,3.6vw,42px)/1.06 var(--font-jakarta)", letterSpacing: "-.02em", color: "var(--ink)" }}>
                What sets us apart.
              </h2>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(260px,1fr))", gap: "clamp(16px,2vw,24px)" }}>
              {features.map(({ title, icon, desc }) => (
                <div key={title} style={{ background: "#fff", border: "1px solid var(--line)", borderRadius: 20, padding: "28px 26px" }}>
                  <div style={{ width: 50, height: 50, borderRadius: 14, background: "rgba(196,146,43,.12)", display: "grid", placeItems: "center", fontSize: 22, marginBottom: 18 }}>
                    {icon}
                  </div>
                  <h3 style={{ margin: 0, font: "700 18px var(--font-jakarta)", color: "var(--ink)" }}>{title}</h3>
                  <p style={{ margin: "10px 0 0", font: "500 14px/1.6 var(--font-jakarta)", color: "var(--body)" }}>{desc}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* CTA */}
        <div style={{ maxWidth: 1240, margin: "0 auto", padding: "clamp(48px,6vw,80px) clamp(20px,4vw,40px)", textAlign: "center" }}>
          <h2 style={{ margin: 0, font: "800 clamp(24px,3.4vw,40px)/1.1 var(--font-jakarta)", letterSpacing: "-.02em", color: "var(--ink)" }}>
            Ready to build with Volttam?
          </h2>
          <p style={{ margin: "14px auto 28px", font: "500 16px/1.6 var(--font-jakarta)", color: "var(--body)", maxWidth: 400 }}>
            Whether it&apos;s a property or paint, we&apos;d love to hear from you.
          </p>
          <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: 12 }}>
            <Link href="/properties" style={{ padding: "15px 28px", borderRadius: 14, background: "var(--green-deep)", color: "#fff", font: "700 15px var(--font-jakarta)" }}>
              View Properties
            </Link>
            <Link href="/contact" style={{ padding: "15px 28px", borderRadius: 14, background: "#fff", border: "1px solid var(--line)", color: "var(--ink)", font: "700 15px var(--font-jakarta)" }}>
              Get in Touch
            </Link>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
