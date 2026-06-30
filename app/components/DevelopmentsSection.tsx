import Image from "next/image";

const properties = [
  {
    img: "/assets/building-hero.jpg",
    imgPos: "center 30%",
    name: "Skyline Twin Duplex",
    status: "READY",
    statusStyle: { color: "var(--green)", background: "rgba(31,122,67,.1)" },
    location: "Lekki Phase 1, Lagos",
    price: "₦450M",
    beds: 5,
    baths: 6,
    overlay: null,
  },
  {
    img: "/assets/building-3.png",
    imgPos: "center 18%",
    name: "Cove Terraces",
    status: "SELLING",
    statusStyle: { color: "var(--gold)", background: "rgba(196,146,43,.12)" },
    location: "Ikoyi, Lagos",
    price: "₦620M",
    beds: 4,
    baths: 5,
    overlay: null,
  },
  {
    img: "/assets/building-sketch.png",
    imgPos: "center 28%",
    name: "Aurora Heights",
    status: "Q4 2026",
    statusStyle: { color: "var(--body)", background: "var(--surface)" },
    location: "Victoria Island, Lagos",
    price: "From ₦380M",
    beds: null,
    baths: null,
    overlay: "IN CONSTRUCTION",
  },
];

export default function DevelopmentsSection() {
  return (
    <section style={{ background: "var(--surface)", borderTop: "1px solid var(--line)", borderBottom: "1px solid var(--line)" }}>
      <div
        style={{
          maxWidth: 1240,
          margin: "0 auto",
          padding: "clamp(56px,8vw,100px) clamp(20px,4vw,40px)",
        }}
      >
        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            alignItems: "flex-end",
            justifyContent: "space-between",
            gap: 16,
            marginBottom: "clamp(28px,4vw,46px)",
          }}
        >
          <h2 style={{ margin: 0, font: "800 clamp(26px,3.6vw,42px)/1.05 var(--font-jakarta)", letterSpacing: "-.02em", color: "var(--ink)" }}>
            Landmark developments.
          </h2>
          <span style={{ font: "500 15px var(--font-jakarta)", color: "var(--body)", maxWidth: 380 }}>
            From ready-to-move residences to projects rising now—each finished in Volttam paint.
          </span>
        </div>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit,minmax(280px,1fr))",
            gap: "clamp(18px,2vw,26px)",
          }}
        >
          {properties.map((p) => (
            <div
              key={p.name}
              style={{
                background: "#fff",
                border: "1px solid var(--line)",
                borderRadius: 20,
                overflow: "hidden",
                boxShadow: "0 20px 40px -28px rgba(14,58,36,.35)",
              }}
            >
              <div style={{ aspectRatio: "4/3", overflow: "hidden", position: "relative", background: "#fbfdfb" }}>
                <Image
                  src={p.img}
                  alt={p.name}
                  fill
                  sizes="(max-width: 767px) 100vw, (max-width: 1240px) calc(33vw - 24px), 380px"
                  style={{ objectFit: "cover", objectPosition: p.imgPos }}
                />
                {p.overlay && (
                  <span
                    style={{
                      position: "absolute",
                      left: 12,
                      top: 12,
                      font: "700 9px var(--font-grotesk)",
                      letterSpacing: ".14em",
                      color: "var(--green)",
                      padding: "5px 10px",
                      background: "rgba(255,255,255,.85)",
                      borderRadius: 20,
                      border: "1px solid var(--line)",
                    }}
                  >
                    {p.overlay}
                  </span>
                )}
              </div>
              <div style={{ padding: "18px 18px 20px" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 10 }}>
                  <h3 style={{ margin: 0, font: "700 17px var(--font-jakarta)", color: "var(--ink)" }}>{p.name}</h3>
                  <span
                    style={{
                      font: "700 9px var(--font-grotesk)",
                      letterSpacing: ".12em",
                      padding: "5px 9px",
                      borderRadius: 20,
                      ...p.statusStyle,
                    }}
                  >
                    {p.status}
                  </span>
                </div>
                <div style={{ font: "500 13px var(--font-jakarta)", color: "var(--muted)", marginTop: 5 }}>{p.location}</div>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 16 }}>
                  <span style={{ font: "800 19px var(--font-jakarta)", color: "var(--gold)" }}>{p.price}</span>
                  {p.beds && (
                    <span style={{ font: "600 12px var(--font-jakarta)", color: "var(--body)" }}>
                      {p.beds} bd · {p.baths} ba
                    </span>
                  )}
                  {!p.beds && (
                    <span style={{ font: "600 12px var(--font-jakarta)", color: "var(--body)" }}>Reserve now</span>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
