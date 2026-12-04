import type { Metadata } from "next";
import Link from "next/link";
import Header from "@/app/components/Header";
import Footer from "@/app/components/Footer";
import JsonLd from "@/app/components/JsonLd";
import { getPaintProducts } from "@/lib/queries";
import PaintCalculator from "@/app/components/PaintCalculator";
import SisterSiteCallout from "@/app/components/SisterSiteCallout";
import ProtectedImage from "@/app/components/ProtectedImage";
import AddToCartButton from "@/app/components/AddToCartButton";
import BulkOrderOffer from "@/app/components/BulkOrderOffer";
import BulkOrderPopup from "@/app/components/BulkOrderPopup";
import { absoluteUrl } from "@/lib/site";
import { pageMetadata } from "@/lib/seo";

export const dynamic = 'force-dynamic';

export const metadata: Metadata = pageMetadata({
  title: "Buy Premium Paint in Lagos",
  description:
    "Buy Volttam premium paint in Lagos — screeding, emulsion, matt and satin in 20-litre buckets. Compare prices and request a bulk paint quote for 200+ buckets.",
  path: "/paint",
});

function toAbsoluteImage(src: string): string {
  return /^https?:\/\//.test(src) ? src : absoluteUrl(src);
}

export default async function PaintPage() {
  const paintProducts = await getPaintProducts();

  const productsSchema = {
    "@context": "https://schema.org",
    "@graph": [
      ...paintProducts.map((p) => {
        const price = Number(p.price.replace(/[^\d.]/g, ""));
        return {
          "@type": "Product",
          name: p.name,
          description: p.longDesc,
          sku: p.productId,
          category: "Paint",
          brand: { "@type": "Brand", name: "Volttam" },
          ...(p.img ? { image: toAbsoluteImage(p.img) } : {}),
          ...(Number.isFinite(price) && price > 0
            ? {
                offers: {
                  "@type": "Offer",
                  url: absoluteUrl("/paint"),
                  price,
                  priceCurrency: "NGN",
                  availability: "https://schema.org/InStock",
                  itemCondition: "https://schema.org/NewCondition",
                },
              }
            : {}),
        };
      }),
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: absoluteUrl("/") },
          { "@type": "ListItem", position: 2, name: "Paint", item: absoluteUrl("/paint") },
        ],
      },
    ],
  };

  return (
    <>
      <Header />
      <main>
        {/* Hero */}
        <div style={{ background: "var(--green-deep)", color: "#fff" }}>
          <div style={{ maxWidth: 1240, margin: "0 auto", padding: "clamp(60px,8vw,100px) clamp(20px,4vw,40px) clamp(40px,5vw,60px)" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 14 }}>
              <span style={{ width: 22, height: 1.5, background: "var(--gold)" }} />
              <span style={{ font: "600 11px var(--font-grotesk)", letterSpacing: ".26em", color: "var(--gold-lt)" }}>VOLTTAM PAINT</span>
            </div>
            <h1 style={{ margin: 0, font: "800 clamp(32px,5vw,58px)/1.04 var(--font-jakarta)", letterSpacing: "-.02em", color: "#fff", maxWidth: 700 }}>
              Buy Premium Paint in Lagos.
            </h1>
            <p style={{ margin: "16px 0 0", font: "500 clamp(15px,1.5vw,17px)/1.6 var(--font-jakarta)", color: "rgba(255,255,255,.78)", maxWidth: 520 }}>
              Professional-grade finishes engineered for Nigerian conditions. The paint that protects the build, available in 20-litre buckets for your projects in Lagos and across Nigeria.
            </p>
          </div>
        </div>

        {/* Products */}
        <div style={{ maxWidth: 1240, margin: "0 auto", padding: "clamp(48px,6vw,80px) clamp(20px,4vw,40px)" }}>
          <p style={{ margin: "0 0 22px", font: "500 13px/1.5 var(--font-grotesk)", letterSpacing: ".04em", color: "var(--muted)" }}>
            All finishes are supplied in 20-litre buckets. Prices shown are per bucket.
          </p>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(280px,1fr))", gap: "clamp(20px,2.5vw,32px)" }}>
            {paintProducts.map((p) => (
              <div key={p.id} id={p.productId} style={{ background: "#fff", border: "1px solid var(--line)", borderRadius: 22, overflow: "hidden", boxShadow: "0 16px 36px -26px rgba(14,58,36,.3)", scrollMarginTop: 90 }}>
                {/* Swatch */}
                <div style={{ height: 120, background: p.gradient, position: "relative" }}>
                  {p.img ? (
                    <ProtectedImage
                      src={p.img}
                      alt={`Volttam ${p.name} paint product`}
                      fill
                      sizes="(max-width: 767px) 100vw, (max-width: 1240px) 45vw, 380px"
                      style={{ objectFit: "cover" }}
                    />
                  ) : (
                    <div style={{ position: "absolute", inset: 0, background: "linear-gradient(115deg,rgba(255,255,255,.35),transparent 46%)" }} />
                  )}
                  <div style={{ position: "absolute", inset: 0, background: "linear-gradient(to top, rgba(0,0,0,.55), transparent 60%)" }} />
                  <h2 style={{ margin: 0, position: "absolute", bottom: 14, left: 16, font: "800 22px var(--font-jakarta)", color: "#fff", textShadow: "0 2px 8px rgba(0,0,0,.18)" }}>{p.name}</h2>
                </div>

                <div style={{ padding: "20px 20px 24px" }}>
                  <div style={{ font: "500 13px var(--font-grotesk)", color: "var(--muted)", letterSpacing: ".04em", marginBottom: 12 }}>{p.desc.toUpperCase()}</div>
                  <p style={{ margin: 0, font: "500 14px/1.6 var(--font-jakarta)", color: "var(--body)" }}>{p.longDesc}</p>

                  {/* Features */}
                  <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginTop: 16 }}>
                    {p.features.map((f) => (
                      <span key={f} style={{ padding: "5px 11px", borderRadius: 20, background: "var(--surface)", border: "1px solid var(--line)", font: "600 11px var(--font-jakarta)", color: "var(--body)" }}>
                        {f}
                      </span>
                    ))}
                  </div>

                  {/* Price + CTA */}
                  <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: 12, marginTop: 20, paddingTop: 16, borderTop: "1px solid var(--line)" }}>
                    <span style={{ font: "800 20px var(--font-jakarta)", color: "var(--gold-text)" }}>{p.price}</span>
                    <div style={{ display: "flex", alignItems: "center", gap: 10, marginLeft: "auto" }}>
                      <AddToCartButton productId={p.productId} name={p.name} price={p.price} />
                      <Link href="/contact" style={{ padding: "10px 18px", borderRadius: 12, background: "var(--green-deep)", color: "#fff", font: "700 13px var(--font-jakarta)" }}>
                        Order Sample
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <SisterSiteCallout variant="paint" />
        <PaintCalculator />

        {/* Bulk offer + bottom CTA */}
        <div style={{ background: "var(--surface)", borderTop: "1px solid var(--line)" }}>
          <div style={{ maxWidth: 1240, margin: "0 auto", padding: "clamp(48px,6vw,72px) clamp(20px,4vw,40px)", textAlign: "center" }}>
            <BulkOrderOffer compact />
            <h2 style={{ margin: "clamp(36px,5vw,56px) 0 0", font: "800 clamp(24px,3.4vw,38px)/1.1 var(--font-jakarta)", letterSpacing: "-.02em", color: "var(--ink)" }}>
              Need a custom quote?
            </h2>
            <p style={{ margin: "14px auto 28px", font: "500 16px/1.6 var(--font-jakarta)", color: "var(--body)", maxWidth: 440 }}>
              Our team handles bulk orders for developers, contractors and interior designers across Nigeria.
            </p>
            <Link href="/paint-projects" style={{ display: "inline-flex", alignItems: "center", padding: "15px 28px", borderRadius: 14, background: "linear-gradient(180deg,var(--gold-lt),var(--gold))", color: "#231703", font: "700 15px var(--font-jakarta)", boxShadow: "0 12px 26px -10px rgba(196,146,43,.5)" }}>
              Request a Paint Quote
            </Link>
          </div>
        </div>
      </main>
      <Footer />
      <BulkOrderPopup />
      <JsonLd data={productsSchema} />
    </>
  );
}
