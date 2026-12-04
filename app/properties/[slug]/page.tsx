import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import Header from "@/app/components/Header";
import Footer from "@/app/components/Footer";
import JsonLd from "@/app/components/JsonLd";
import { getPropertyBySlug } from "@/lib/queries";
import PropertyGallery from "@/app/components/PropertyGallery";
import PropertyShareButtons from "@/app/components/PropertyShareButtons";
import MortgageCalculator from "@/app/components/MortgageCalculator";
import { absoluteUrl } from "@/lib/site";
import { pageMetadata } from "@/lib/seo";

export const dynamic = 'force-dynamic';

type Props = { params: Promise<{ slug: string }> };

function toAbsoluteImage(src: string): string {
  return /^https?:\/\//.test(src) ? src : absoluteUrl(src);
}

/** Preserve the visible location while avoiding "Ajah, Lagos, Lagos" in schema. */
function localityFor(location: string): string {
  return location.replace(/,\s*Lagos\s*$/i, "").trim() || location;
}

/** Read the first amount from labels such as "From ₦80,000,000" or a price range. */
function parsePriceAmount(value: string): number {
  const match = value.match(/\d[\d,]*(?:\.\d+)?/);
  if (!match) return Number.NaN;
  const amount = Number(match[0].replace(/,/g, ""));
  return Number.isFinite(amount) ? amount : Number.NaN;
}

function listingAvailability(
  statusLabel: string,
  overlay: string | null,
): string | undefined {
  if (/sold/i.test(statusLabel)) return "https://schema.org/SoldOut";
  if (/construction|upcoming|pre-?launch|off-?plan/i.test(`${statusLabel} ${overlay ?? ""}`)) {
    return undefined;
  }
  return "https://schema.org/InStock";
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const property = await getPropertyBySlug(slug);
  if (!property) notFound();
  return pageMetadata({
    title: `${property.name} — ${property.location}`,
    description: property.description,
    path: `/properties/${slug}`,
    ogImage: toAbsoluteImage(property.img),
  });
}

export default async function PropertyDetailPage({ params }: Props) {
  const { slug } = await params;
  const property = await getPropertyBySlug(slug);
  if (!property) notFound();

  const statusColors = {
    green: { color: "var(--green)", background: "rgba(31,122,67,.1)" },
    gold: { color: "var(--gold-text)", background: "rgba(196,146,43,.12)" },
    muted: { color: "var(--body)", background: "var(--surface)" },
  };
  const sc = statusColors[property.statusColor as keyof typeof statusColors] ?? statusColors.muted;

  const images = Array.from(new Set([property.img, ...property.gallery].filter(Boolean))).map(toAbsoluteImage);
  const priceDigits = parsePriceAmount(property.price);
  const areaDigits = property.area ? parsePriceAmount(property.area) : Number.NaN;
  const availability = listingAvailability(property.statusLabel, property.overlay);

  const listingSchema = {
    "@context": "https://schema.org",
    "@type": "RealEstateListing",
    name: property.name,
    description: property.description,
    url: absoluteUrl(`/properties/${slug}`),
    image: images,
    address: {
      "@type": "PostalAddress",
      addressLocality: localityFor(property.location),
      addressRegion: "Lagos",
      addressCountry: "NG",
    },
    ...(Number.isFinite(areaDigits) && areaDigits > 0
      ? { floorSize: { "@type": "QuantitativeValue", value: areaDigits, unitCode: "MTK" } }
      : {}),
    ...(property.beds
      ? {
          about: {
            "@type": "Residence",
            name: property.name,
            numberOfRooms: property.beds,
            ...(property.baths ? { numberOfBathroomsTotal: property.baths } : {}),
          },
        }
      : {}),
    ...(Number.isFinite(priceDigits) && priceDigits > 0
      ? {
          offers: {
            "@type": "Offer",
            price: priceDigits,
            priceCurrency: "NGN",
            ...(availability ? { availability } : {}),
            url: absoluteUrl(`/properties/${slug}`),
          },
        }
      : {}),
  };

  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: absoluteUrl("/") },
      { "@type": "ListItem", position: 2, name: "Properties", item: absoluteUrl("/properties") },
      { "@type": "ListItem", position: 3, name: property.name, item: absoluteUrl(`/properties/${slug}`) },
    ],
  };

  return (
    <>
      <Header />
      <main>
        {/* Breadcrumb */}
        <div style={{ borderBottom: "1px solid var(--line)", background: "var(--surface)" }}>
          <div style={{ maxWidth: 1240, margin: "0 auto", padding: "14px clamp(20px,4vw,40px)", display: "flex", alignItems: "center", gap: 8, font: "500 13px var(--font-jakarta)", color: "var(--muted)" }}>
            <Link href="/" style={{ color: "var(--muted)" }}>Home</Link>
            <span>›</span>
            <Link href="/properties" style={{ color: "var(--muted)" }}>Properties</Link>
            <span>›</span>
            <span style={{ color: "var(--ink)" }}>{property.name}</span>
          </div>
        </div>

        {/* Gallery */}
        <div style={{ maxWidth: 1240, margin: "0 auto", padding: "clamp(24px,3vw,36px) clamp(20px,4vw,40px) 0" }}>
          <PropertyGallery images={property.gallery} altPrefix={`${property.name} — ${property.location}`} />
        </div>

        {/* Content */}
        <div style={{ maxWidth: 1240, margin: "0 auto", padding: "clamp(36px,5vw,60px) clamp(20px,4vw,40px)" }}>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "clamp(36px,5vw,64px)", alignItems: "flex-start" }}>
            {/* Left — main info */}
            <div style={{ flex: "1 1 380px", minWidth: 300 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap", marginBottom: 18 }}>
                <span style={{ font: "700 9px var(--font-grotesk)", letterSpacing: ".14em", padding: "6px 12px", borderRadius: 20, ...sc }}>
                  ● {property.statusLabel}
                </span>
                <span style={{ font: "500 14px var(--font-jakarta)", color: "var(--muted)" }}>{property.location}</span>
              </div>

              <h1 style={{ margin: 0, font: "800 clamp(28px,4vw,46px)/1.05 var(--font-jakarta)", letterSpacing: "-.02em", color: "var(--ink)" }}>
                {property.name}
              </h1>

              <div style={{ font: "800 clamp(26px,3vw,36px) var(--font-jakarta)", color: "var(--gold-text)", marginTop: 16 }}>
                {property.price}
              </div>

              <p style={{ margin: "20px 0 0", font: "500 16px/1.65 var(--font-jakarta)", color: "var(--body)", maxWidth: 520 }}>
                {property.description}
              </p>

              {/* Specs */}
              {(property.beds || property.area) && (
                <div style={{ display: "flex", flexWrap: "wrap", gap: 10, marginTop: 28 }}>
                  {property.beds && (
                    <>
                      <div style={{ flex: 1, minWidth: 80, textAlign: "center", padding: "14px 8px", background: "var(--surface)", borderRadius: 14, border: "1px solid var(--line)" }}>
                        <div style={{ font: "800 18px var(--font-jakarta)", color: "var(--ink)" }}>{property.beds}</div>
                        <div style={{ font: "600 10px var(--font-grotesk)", letterSpacing: ".1em", color: "var(--muted)", marginTop: 3 }}>BEDS</div>
                      </div>
                      <div style={{ flex: 1, minWidth: 80, textAlign: "center", padding: "14px 8px", background: "var(--surface)", borderRadius: 14, border: "1px solid var(--line)" }}>
                        <div style={{ font: "800 18px var(--font-jakarta)", color: "var(--ink)" }}>{property.baths}</div>
                        <div style={{ font: "600 10px var(--font-grotesk)", letterSpacing: ".1em", color: "var(--muted)", marginTop: 3 }}>BATHS</div>
                      </div>
                    </>
                  )}
                  {property.area && (
                    <div style={{ flex: 1, minWidth: 80, textAlign: "center", padding: "14px 8px", background: "var(--surface)", borderRadius: 14, border: "1px solid var(--line)" }}>
                      <div style={{ font: "800 18px var(--font-jakarta)", color: "var(--ink)" }}>{property.area}</div>
                      <div style={{ font: "600 10px var(--font-grotesk)", letterSpacing: ".1em", color: "var(--muted)", marginTop: 3 }}>AREA</div>
                    </div>
                  )}
                </div>
              )}

              {/* Features */}
              <div style={{ marginTop: 28 }}>
                <div style={{ font: "700 12px var(--font-grotesk)", letterSpacing: ".16em", color: "var(--ink)", marginBottom: 14 }}>FEATURES</div>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                  {property.features.map((f) => (
                    <span key={f} style={{ padding: "8px 14px", borderRadius: 30, background: "var(--surface)", border: "1px solid var(--line)", font: "600 13px var(--font-jakarta)", color: "var(--body)" }}>
                      ✓ {f}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* Right — CTA card */}
            <div style={{ flex: "0 1 320px", minWidth: 280, position: "sticky", top: 80 }}>
              <div style={{ background: "#fff", border: "1px solid var(--line)", borderRadius: 22, padding: 26, boxShadow: "0 24px 50px -30px rgba(14,58,36,.3)" }}>
                <div style={{ font: "700 12px var(--font-grotesk)", letterSpacing: ".16em", color: "var(--green)", marginBottom: 6 }}>INTERESTED?</div>
                <div style={{ font: "700 20px var(--font-jakarta)", color: "var(--ink)", marginBottom: 6 }}>Schedule a viewing</div>
                <div style={{ font: "500 14px/1.55 var(--font-jakarta)", color: "var(--body)", marginBottom: 22 }}>
                  Talk to our team about {property.name}. We&apos;ll arrange a private viewing at your convenience.
                </div>
                <Link href={`/contact?interest=viewing&property=${encodeURIComponent(property.name)}`} style={{ display: "block", textAlign: "center", padding: "15px 20px", borderRadius: 14, background: "linear-gradient(180deg,var(--gold-lt),var(--gold))", color: "#231703", font: "700 15px var(--font-jakarta)", marginBottom: 10 }}>
                  Book a Viewing
                </Link>
                <Link href={`/contact?interest=brochure&property=${encodeURIComponent(property.name)}`} style={{ display: "block", textAlign: "center", padding: "15px 20px", borderRadius: 14, background: "#fff", border: "1px solid var(--line)", color: "var(--ink)", font: "700 15px var(--font-jakarta)" }}>
                  Request Brochure
                </Link>
                <div style={{ marginTop: 20, paddingTop: 20, borderTop: "1px solid var(--line)", font: "500 13px var(--font-jakarta)", color: "var(--muted)" }}>
                  <div>📞 +234 812 694 9927</div>
                  <div style={{ marginTop: 6 }}>✉ hello@volttam.com</div>
                </div>
                <PropertyShareButtons name={property.name} slug={property.slug} price={property.price} />
                <MortgageCalculator propertyPrice={property.price} />
              </div>
              <Link href="/properties" style={{ display: "block", textAlign: "center", marginTop: 14, font: "600 14px var(--font-jakarta)", color: "var(--green)" }}>
                ← Back to all properties
              </Link>
            </div>
          </div>
        </div>
      </main>
      <Footer />
      <JsonLd data={listingSchema} />
      <JsonLd data={breadcrumbSchema} />
    </>
  );
}
