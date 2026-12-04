import type { Metadata } from "next";
import Link from "next/link";
import Header from "@/app/components/Header";
import ProtectedImage from "@/app/components/ProtectedImage";
import Footer from "@/app/components/Footer";
import JsonLd from "@/app/components/JsonLd";
import { getPublishedProperties } from "@/lib/queries";
import { absoluteUrl } from "@/lib/site";
import { pageMetadata } from "@/lib/seo";

export const dynamic = 'force-dynamic';

export const metadata: Metadata = pageMetadata({
  title: "Properties for Sale in Lagos",
  description:
    "Browse Volttam's landmark residential developments across Lekki, Ikoyi and Victoria Island. Ready-to-move and off-plan homes, finished to an uncompromising standard.",
  path: "/properties",
});

export default async function PropertiesPage() {
  const properties = await getPublishedProperties();

  const itemListSchema = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "Volttam properties for sale in Lagos",
    itemListElement: properties.map((p, i) => ({
      "@type": "ListItem",
      position: i + 1,
      url: absoluteUrl(`/properties/${p.slug}`),
      name: p.name,
    })),
  };

  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: absoluteUrl("/") },
      { "@type": "ListItem", position: 2, name: "Properties", item: absoluteUrl("/properties") },
    ],
  };

  return (
    <>
      <Header />
      <main>
        {/* Page hero */}
        <div style={{ background: "var(--surface)", borderBottom: "1px solid var(--line)" }}>
          <div style={{ maxWidth: 1240, margin: "0 auto", padding: "clamp(60px,8vw,100px) clamp(20px,4vw,40px) clamp(40px,5vw,60px)" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 14 }}>
              <span style={{ width: 22, height: 1.5, background: "var(--gold)" }} />
              <span style={{ font: "600 11px var(--font-grotesk)", letterSpacing: ".26em", color: "var(--green)" }}>OUR DEVELOPMENTS</span>
            </div>
            <h1 style={{ margin: 0, font: "800 clamp(32px,5vw,58px)/1.04 var(--font-jakarta)", letterSpacing: "-.02em", color: "var(--ink)" }}>
              Properties for Sale in Lagos.
            </h1>
            <p style={{ margin: "16px 0 0", font: "500 clamp(15px,1.5vw,17px)/1.6 var(--font-jakarta)", color: "var(--body)", maxWidth: 500 }}>
              Homes built to last — from ready-to-move residences to projects rising now, each built to the Volttam standard and finished in Volttam paint.
            </p>
          </div>
        </div>

        {/* Properties grid */}
        <div style={{ maxWidth: 1240, margin: "0 auto", padding: "clamp(48px,6vw,80px) clamp(20px,4vw,40px)" }}>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(320px,1fr))", gap: "clamp(20px,2.5vw,32px)" }}>
            {properties.map((p) => (
              <Link
                key={p.slug}
                href={`/properties/${p.slug}`}
                style={{ textDecoration: "none", display: "block", background: "#fff", border: "1px solid var(--line)", borderRadius: 22, overflow: "hidden", boxShadow: "0 20px 40px -28px rgba(14,58,36,.3)", transition: "transform .2s, box-shadow .2s" }}
              >
                {/* Image */}
                <div style={{ aspectRatio: "4/3", position: "relative", background: "#f6f7f5", overflow: "hidden" }}>
                  <ProtectedImage src={p.img} alt={`${p.name} — ${p.location}`} fill style={{ objectFit: "cover", objectPosition: p.imgPos }} />
                  {p.overlay && (
                    <span style={{ position: "absolute", left: 12, top: 12, font: "700 9px var(--font-grotesk)", letterSpacing: ".14em", color: "var(--green)", padding: "5px 10px", background: "rgba(255,255,255,.88)", borderRadius: 20, border: "1px solid var(--line)" }}>
                      {p.overlay}
                    </span>
                  )}
                </div>

                {/* Info */}
                <div style={{ padding: "20px 20px 22px" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 10 }}>
                    <h2 style={{ margin: 0, font: "700 18px var(--font-jakarta)", color: "var(--ink)" }}>{p.name}</h2>
                    <span style={{
                      font: "700 9px var(--font-grotesk)",
                      letterSpacing: ".12em",
                      padding: "5px 9px",
                      borderRadius: 20,
                      whiteSpace: "nowrap",
                      flexShrink: 0,
                      color: p.statusColor === "green" ? "var(--green)" : p.statusColor === "gold" ? "var(--gold-text)" : "var(--body)",
                      background: p.statusColor === "green" ? "rgba(31,122,67,.1)" : p.statusColor === "gold" ? "rgba(196,146,43,.12)" : "var(--surface)",
                    }}>
                      {p.statusLabel}
                    </span>
                  </div>
                  <div style={{ font: "500 13px var(--font-jakarta)", color: "var(--muted)", marginTop: 5 }}>{p.location}</div>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 16 }}>
                    <span style={{ font: "800 20px var(--font-jakarta)", color: "var(--gold-text)" }}>{p.priceShort}</span>
                    {p.beds ? (
                      <span style={{ font: "600 12px var(--font-jakarta)", color: "var(--body)" }}>{p.beds} bd{p.baths ? ` · ${p.baths} ba` : ""}{p.area ? ` · ${p.area}` : ""}</span>
                    ) : (
                      <span style={{ font: "600 12px var(--font-jakarta)", color: "var(--green)" }}>Register interest →</span>
                    )}
                  </div>
                </div>
              </Link>
            ))}
          </div>

          {/* CTA */}
          <div style={{ marginTop: "clamp(40px,5vw,64px)", textAlign: "center" }}>
            <p style={{ font: "500 16px var(--font-jakarta)", color: "var(--body)", marginBottom: 20 }}>
              Can&apos;t find what you&apos;re looking for? Get in touch — we&apos;ll help you find the right fit.
            </p>
            <Link href="/contact" style={{ display: "inline-flex", alignItems: "center", padding: "15px 28px", borderRadius: 14, background: "var(--green-deep)", color: "#fff", font: "700 15px var(--font-jakarta)" }}>
              Book a Viewing
            </Link>
          </div>
        </div>
      </main>
      <Footer />
      <JsonLd data={itemListSchema} />
      <JsonLd data={breadcrumbSchema} />
    </>
  );
}
