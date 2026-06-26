import Link from "next/link";

const paints = [
  {
    name: "Screeding",
    desc: "Superior coverage",
    price: "₦8,500",
    gradient: "linear-gradient(135deg,#cdc3af,#a89d85)",
  },
  {
    name: "Emulsion",
    desc: "Rich colour",
    price: "₦16,000",
    gradient: "linear-gradient(135deg,#dbe3d8,#b7c6b6)",
  },
  {
    name: "Matt",
    desc: "Noise insulation",
    price: "₦42,000",
    gradient: "linear-gradient(135deg,#1f6b3d,#0e3d22)",
  },
  {
    name: "Satin",
    desc: "Silky sheen",
    price: "₦65,000",
    gradient: "linear-gradient(135deg,#3a9a6c,#1d6b43)",
  },
];

export default function PaintSection() {
  return (
    <section
      id="paint"
      style={{
        maxWidth: 1240,
        margin: "0 auto",
        padding: "clamp(60px,9vw,116px) clamp(20px,4vw,40px)",
      }}
    >
      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          gap: "clamp(28px,4vw,64px)",
          alignItems: "center",
        }}
      >
        {/* Left copy */}
        <div style={{ flex: "1 1 300px", minWidth: 280, maxWidth: 440 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 14 }}>
            <span style={{ width: 22, height: 1.5, background: "var(--gold)" }} />
            <span style={{ font: "600 11px var(--font-grotesk)", letterSpacing: ".26em", color: "var(--green)" }}>VOLTTAM PAINT</span>
          </div>
          <h2 style={{ margin: 0, font: "800 clamp(28px,3.8vw,44px)/1.06 var(--font-jakarta)", letterSpacing: "-.02em", color: "var(--ink)" }}>
            The paint that protects the build.
          </h2>
          <p style={{ margin: "18px 0 0", font: "500 16px/1.6 var(--font-jakarta)", color: "var(--body)" }}>
            Professional-grade screeding, emulsion, matt and satin finishes—the same coatings that finish every Volttam residence, available for your own projects.
          </p>
          <Link
            href="#contact"
            style={{ display: "inline-flex", alignItems: "center", gap: 8, marginTop: 26, font: "700 15px var(--font-jakarta)", color: "var(--green)" }}
          >
            Shop all finishes →
          </Link>
        </div>

        {/* Paint cards grid */}
        <div
          style={{
            flex: "1 1 360px",
            minWidth: 300,
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit,minmax(150px,1fr))",
            gap: 14,
          }}
        >
          {paints.map((paint) => (
            <div
              key={paint.name}
              style={{
                background: "#fff",
                border: "1px solid var(--line)",
                borderRadius: 18,
                overflow: "hidden",
                boxShadow: "0 16px 34px -26px rgba(14,58,36,.35)",
              }}
            >
              <div style={{ height: 84, background: paint.gradient, position: "relative" }}>
                <div style={{ position: "absolute", inset: 0, background: "linear-gradient(115deg,rgba(255,255,255,.4),transparent 46%)" }} />
              </div>
              <div style={{ padding: 14 }}>
                <div style={{ font: "700 14px var(--font-jakarta)", color: "var(--ink)" }}>{paint.name}</div>
                <div style={{ font: "500 11px var(--font-grotesk)", color: "var(--muted)", marginTop: 3 }}>{paint.desc}</div>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 10 }}>
                  <span style={{ font: "800 15px var(--font-jakarta)", color: "var(--gold)" }}>{paint.price}</span>
                  <span
                    style={{
                      width: 26,
                      height: 26,
                      borderRadius: 8,
                      background: "rgba(31,122,67,.1)",
                      display: "grid",
                      placeItems: "center",
                      color: "var(--green)",
                      fontSize: 15,
                      cursor: "pointer",
                    }}
                  >
                    +
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
