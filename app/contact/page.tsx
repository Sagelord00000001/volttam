import type { Metadata } from "next";
import Header from "@/app/components/Header";
import Footer from "@/app/components/Footer";
import ContactForm from "@/app/components/ContactForm";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Contact Us",
  description:
    "Book a property viewing, order paint samples, or ask us anything about our Lagos developments and premium paint range. Our team is ready to help and responds within 24 hours.",
  path: "/contact",
});

const contactDetails = [
  { icon: "📞", label: "Phone", value: "+234 812 694 9927" },
  { icon: "✉", label: "Email", value: "hello@volttam.com" },
  { icon: "📍", label: "Address", value: "Beside Lekki Gardens Phase 4, Ajah, Lekki-Epe Expressway, Lagos" },
  { icon: "⏰", label: "Hours", value: "Mon–Fri 8am–6pm WAT" },
];

export default async function ContactPage({
  searchParams,
}: {
  searchParams: Promise<{ interest?: string; property?: string }>;
}) {
  const { interest, property } = await searchParams;
  const initialSubject =
    interest === "brochure"
      ? "Request Brochure"
      : interest === "viewing"
        ? "Book a Viewing"
        : undefined;
  const initialProperty = typeof property === "string" && property.trim() ? property.trim().slice(0, 120) : undefined;

  return (
    <>
      <Header />
      <main>
        {/* Hero */}
        <div style={{ background: "var(--surface)", borderBottom: "1px solid var(--line)" }}>
          <div style={{ maxWidth: 1240, margin: "0 auto", padding: "clamp(60px,8vw,100px) clamp(20px,4vw,40px) clamp(40px,5vw,60px)" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 14 }}>
              <span style={{ width: 22, height: 1.5, background: "var(--gold)" }} />
              <span style={{ font: "600 11px var(--font-grotesk)", letterSpacing: ".26em", color: "var(--green)" }}>GET IN TOUCH</span>
            </div>
            <h1 style={{ margin: 0, font: "800 clamp(32px,5vw,56px)/1.04 var(--font-jakarta)", letterSpacing: "-.02em", color: "var(--ink)" }}>
              Let&apos;s build something together.
            </h1>
            <p style={{ margin: "16px 0 0", font: "500 clamp(15px,1.5vw,17px)/1.6 var(--font-jakarta)", color: "var(--body)", maxWidth: 480 }}>
              Book a property viewing, order paint samples, or ask us anything. We respond within 24 hours.
            </p>
          </div>
        </div>

        {/* Content */}
        <div style={{ maxWidth: 1240, margin: "0 auto", padding: "clamp(48px,6vw,80px) clamp(20px,4vw,40px)" }}>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "clamp(36px,5vw,64px)", alignItems: "flex-start" }}>
            {/* Left — contact info */}
            <div style={{ flex: "1 1 280px", minWidth: 260 }}>
              <h2 style={{ margin: "0 0 24px", font: "700 20px var(--font-jakarta)", color: "var(--ink)" }}>Contact details</h2>
              <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
                {contactDetails.map(({ icon, label, value }) => (
                  <div key={label} style={{ display: "flex", alignItems: "flex-start", gap: 14 }}>
                    <div style={{ width: 42, height: 42, borderRadius: 12, background: "rgba(196,146,43,.12)", display: "grid", placeItems: "center", fontSize: 18, flexShrink: 0 }}>
                      {icon}
                    </div>
                    <div>
                      <div style={{ font: "700 12px var(--font-grotesk)", letterSpacing: ".1em", color: "var(--muted)" }}>{label.toUpperCase()}</div>
                      <div style={{ font: "500 15px var(--font-jakarta)", color: "var(--ink)", marginTop: 3 }}>{value}</div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Map placeholder */}
              <div style={{ marginTop: 32, height: 220, borderRadius: 18, background: "var(--surface)", border: "1px solid var(--line)", display: "grid", placeItems: "center" }}>
                <div style={{ textAlign: "center", color: "var(--muted)" }}>
                  <div style={{ fontSize: 32, marginBottom: 8 }}>📍</div>
                  <div style={{ font: "500 13px var(--font-jakarta)" }}>Beside Lekki Gardens Phase 4, Ajah</div>
                </div>
              </div>
            </div>

            {/* Right — form */}
            <div style={{ flex: "1 1 380px", minWidth: 320 }}>
              <ContactForm initialSubject={initialSubject} initialProperty={initialProperty} />
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
