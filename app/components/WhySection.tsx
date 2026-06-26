const features = [
  {
    title: "Built Strong",
    desc: "Superior coverage and lasting protection, made to exceed expectations.",
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#c4922b" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 2 4 5v6c0 5 3.5 8 8 11 4.5-3 8-6 8-11V5z" />
      </svg>
    ),
  },
  {
    title: "Premium Quality",
    desc: "Uncompromising standards in every product and every property.",
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#c4922b" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
        <path d="m9 12 2 2 4-4M12 2 4 5v6c0 5 3.5 8 8 11 4.5-3 8-6 8-11V5z" />
      </svg>
    ),
  },
  {
    title: "Sustainable Growth",
    desc: "Communities and properties designed for the long term.",
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#c4922b" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 21c5-2 8-6 8-11a8 8 0 0 0-8-8 8 8 0 0 0-8 8c0 5 3 9 8 11zM12 13c2.5 0 4-2 4-4" />
      </svg>
    ),
  },
  {
    title: "Customer First",
    desc: "Expert support and trusted partnership, always.",
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#c4922b" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
        <path d="M20 21a8 8 0 0 0-16 0M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8z" />
      </svg>
    ),
  },
];

export default function WhySection() {
  return (
    <section
      id="why"
      style={{ background: "var(--surface)", borderTop: "1px solid var(--line)" }}
    >
      <div
        style={{
          maxWidth: 1240,
          margin: "0 auto",
          padding: "clamp(60px,9vw,116px) clamp(20px,4vw,40px)",
        }}
      >
        <div style={{ textAlign: "center", maxWidth: 600, margin: "0 auto clamp(36px,5vw,60px)" }}>
          <div style={{ display: "inline-flex", alignItems: "center", gap: 10, marginBottom: 14 }}>
            <span style={{ width: 22, height: 1.5, background: "var(--gold)" }} />
            <span style={{ font: "600 11px var(--font-grotesk)", letterSpacing: ".26em", color: "var(--green)" }}>WHY VOLTTAM</span>
            <span style={{ width: 22, height: 1.5, background: "var(--gold)" }} />
          </div>
          <h2 style={{ margin: 0, font: "800 clamp(28px,4vw,46px)/1.06 var(--font-jakarta)", letterSpacing: "-.02em", color: "var(--ink)" }}>
            Two strengths. One standard.
          </h2>
        </div>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit,minmax(230px,1fr))",
            gap: "clamp(16px,2vw,24px)",
          }}
        >
          {features.map(({ title, desc, icon }) => (
            <div
              key={title}
              style={{
                background: "#fff",
                border: "1px solid var(--line)",
                borderRadius: 20,
                padding: 26,
              }}
            >
              <div
                style={{
                  width: 46,
                  height: 46,
                  borderRadius: 13,
                  background: "rgba(196,146,43,.12)",
                  display: "grid",
                  placeItems: "center",
                  marginBottom: 18,
                }}
              >
                {icon}
              </div>
              <h3 style={{ margin: 0, font: "700 17px var(--font-jakarta)", color: "var(--ink)" }}>{title}</h3>
              <p style={{ margin: "8px 0 0", font: "500 14px/1.55 var(--font-jakarta)", color: "var(--body)" }}>{desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
