import Link from "next/link";
import { getPublishedProperties } from "@/lib/queries";
import ProtectedImage from "@/app/components/ProtectedImage";
import BuildAnimation from "@/app/components/BuildAnimation";

export default async function PropertiesSection() {
  const properties = await getPublishedProperties();
  const property = properties[0];
  if (!property) return null;

  return (
    <section
      id="properties"
      style={{
        maxWidth: 1240,
        margin: "0 auto",
        padding: "clamp(60px,9vw,116px) clamp(20px,4vw,40px) clamp(30px,5vw,60px)",
      }}
    >
      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          alignItems: "flex-end",
          justifyContent: "space-between",
          gap: 18,
          marginBottom: "clamp(30px,4vw,52px)",
        }}
      >
        <div>
          <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 14 }}>
            <span style={{ width: 22, height: 1.5, background: "var(--gold)" }} />
            <span style={{ font: "600 11px var(--font-grotesk)", letterSpacing: ".26em", color: "var(--green)" }}>FEATURED PROPERTY</span>
          </div>
          <h2 style={{ margin: 0, font: "800 clamp(28px,4vw,46px)/1.05 var(--font-jakarta)", letterSpacing: "-.02em", color: "var(--ink)" }}>
            Homes built to last.
          </h2>
        </div>
        <Link href="/properties" style={{ font: "700 14px var(--font-jakarta)", color: "var(--green)", whiteSpace: "nowrap" }}>
          View all developments →
        </Link>
      </div>

      {/* The build animation */}
      <div style={{ marginBottom: "clamp(40px,5vw,64px)" }}>
        <BuildAnimation />
      </div>

      <div style={{ display: "flex", flexWrap: "wrap", gap: "clamp(20px,3vw,44px)", alignItems: "stretch" }}>
        {/* Image */}
        <div
          style={{
            flex: "1 1 380px",
            minWidth: 300,
            borderRadius: 24,
            overflow: "hidden",
            boxShadow: "0 36px 70px -32px rgba(14,58,36,.4),0 0 0 1px var(--line)",
            minHeight: 380,
            position: "relative",
          }}
        >
          <ProtectedImage
            src={property.img}
            alt={`${property.name} — ${property.location}`}
            fill
            sizes="(max-width: 767px) 100vw, calc(50vw - 32px)"
            style={{ objectFit: "cover", objectPosition: property.imgPos }}
          />
        </div>

        {/* Info */}
        <div style={{ flex: "1 1 320px", minWidth: 280, display: "flex", flexDirection: "column", justifyContent: "center" }}>
          <div
            style={{
              display: "inline-flex",
              alignSelf: "flex-start",
              alignItems: "center",
              gap: 7,
              padding: "6px 12px",
              borderRadius: 30,
              background: "rgba(31,122,67,.1)",
              font: "700 10px var(--font-grotesk)",
              letterSpacing: ".14em",
              color: "var(--green)",
              marginBottom: 18,
            }}
          >
            ● {property.statusLabel}
          </div>
          <h3 style={{ margin: 0, font: "800 clamp(24px,2.8vw,34px)/1.1 var(--font-jakarta)", letterSpacing: "-.02em", color: "var(--ink)" }}>
            {property.name}
          </h3>
          <div style={{ font: "500 15px var(--font-jakarta)", color: "var(--body)", marginTop: 6 }}>
            {property.location}{property.beds ? ` · ${property.beds} Bedroom Detached` : ""}
          </div>
          <div style={{ font: "800 clamp(26px,3vw,34px) var(--font-jakarta)", color: "var(--gold-text)", marginTop: 18 }}>
            {property.price}
          </div>
          <p style={{ margin: "16px 0 0", maxWidth: 430, font: "500 15px/1.6 var(--font-jakarta)", color: "var(--body)" }}>
            {property.description}
          </p>

          {/* Specs */}
          {(property.beds || property.area) && (
            <div style={{ display: "flex", flexWrap: "wrap", gap: 10, marginTop: 24 }}>
              {property.beds && (
                <div style={{ flex: 1, minWidth: 84, textAlign: "center", padding: "14px 8px", background: "var(--surface)", borderRadius: 14, border: "1px solid var(--line)" }}>
                  <div style={{ font: "800 17px var(--font-jakarta)", color: "var(--ink)" }}>{property.beds}</div>
                  <div style={{ font: "600 10px var(--font-grotesk)", letterSpacing: ".1em", color: "var(--muted)", marginTop: 3 }}>BEDS</div>
                </div>
              )}
              {property.baths && (
                <div style={{ flex: 1, minWidth: 84, textAlign: "center", padding: "14px 8px", background: "var(--surface)", borderRadius: 14, border: "1px solid var(--line)" }}>
                  <div style={{ font: "800 17px var(--font-jakarta)", color: "var(--ink)" }}>{property.baths}</div>
                  <div style={{ font: "600 10px var(--font-grotesk)", letterSpacing: ".1em", color: "var(--muted)", marginTop: 3 }}>BATHS</div>
                </div>
              )}
              {property.area && (
                <div style={{ flex: 1, minWidth: 84, textAlign: "center", padding: "14px 8px", background: "var(--surface)", borderRadius: 14, border: "1px solid var(--line)" }}>
                  <div style={{ font: "800 17px var(--font-jakarta)", color: "var(--ink)" }}>{property.area}</div>
                  <div style={{ font: "600 10px var(--font-grotesk)", letterSpacing: ".1em", color: "var(--muted)", marginTop: 3 }}>AREA</div>
                </div>
              )}
            </div>
          )}

          {/* CTAs */}
          <div style={{ display: "flex", flexWrap: "wrap", gap: 12, marginTop: 24 }}>
            <Link href={`/contact?interest=viewing&property=${encodeURIComponent(property.name)}`} style={{ flex: 1, minWidth: 160, textAlign: "center", padding: 15, borderRadius: 14, background: "var(--green-deep)", color: "#fff", font: "700 15px var(--font-jakarta)" }}>
              Book a Viewing
            </Link>
            <Link href={`/contact?interest=brochure&property=${encodeURIComponent(property.name)}`} style={{ flex: 1, minWidth: 160, textAlign: "center", padding: 15, borderRadius: 14, background: "#fff", border: "1px solid var(--line)", color: "var(--ink)", font: "700 15px var(--font-jakarta)" }}>
              Request Brochure
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
