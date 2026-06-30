import { getPublishedTestimonials } from "@/lib/queries";

export default async function TestimonialsSection() {
  const testimonials = await getPublishedTestimonials();

  return (
    <section style={{ background: "var(--surface)", borderTop: "1px solid var(--line)" }}>
      <div
        style={{
          maxWidth: 1240,
          margin: "0 auto",
          padding: "clamp(60px,9vw,116px) clamp(20px,4vw,40px)",
        }}
      >
        {/* Heading */}
        <div style={{ textAlign: "center", maxWidth: 560, margin: "0 auto clamp(36px,5vw,56px)" }}>
          <div style={{ display: "inline-flex", alignItems: "center", gap: 10, marginBottom: 14 }}>
            <span style={{ width: 22, height: 1.5, background: "var(--gold)" }} />
            <span style={{ font: "600 11px var(--font-grotesk)", letterSpacing: ".26em", color: "var(--green)" }}>TESTIMONIALS</span>
            <span style={{ width: 22, height: 1.5, background: "var(--gold)" }} />
          </div>
          <h2 style={{ margin: 0, font: "800 clamp(26px,3.8vw,44px)/1.06 var(--font-jakarta)", letterSpacing: "-.02em", color: "var(--ink)" }}>
            What our clients say.
          </h2>
        </div>

        {testimonials.length > 0 && (
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit,minmax(280px,1fr))",
              gap: "clamp(16px,2vw,24px)",
            }}
          >
            {testimonials.map(({ id, name, role, quote, property }) => (
              <div
                key={id}
                style={{
                  background: "#fff",
                  border: "1px solid var(--line)",
                  borderRadius: 22,
                  padding: "28px 26px 26px",
                  display: "flex",
                  flexDirection: "column",
                  gap: 16,
                }}
              >
                <div style={{ font: "800 52px var(--font-jakarta)", color: "var(--gold)", lineHeight: 0.7, opacity: 0.55 }}>
                  &ldquo;
                </div>
                <p style={{ margin: 0, font: "500 15px/1.65 var(--font-jakarta)", color: "var(--body)", flex: 1 }}>
                  {quote}
                </p>
                <div style={{ height: 1, background: "var(--line)" }} />
                <div>
                  <div style={{ font: "700 15px var(--font-jakarta)", color: "var(--ink)" }}>{name}</div>
                  <div style={{ font: "500 13px var(--font-jakarta)", color: "var(--muted)", marginTop: 2 }}>{role}</div>
                  {property && (
                    <div
                      style={{
                        display: "inline-flex",
                        alignItems: "center",
                        gap: 5,
                        marginTop: 8,
                        padding: "4px 10px",
                        borderRadius: 20,
                        background: "rgba(31,122,67,.08)",
                        font: "600 11px var(--font-grotesk)",
                        letterSpacing: ".08em",
                        color: "var(--green)",
                      }}
                    >
                      ● {property}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
