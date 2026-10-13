import Header from "@/app/components/Header";
import Footer from "@/app/components/Footer";

export default function Loading() {
  return (
    <>
      <Header />
      <main>
        {/* Hero — identical to the real page, no data dependency */}
        <div style={{ background: "var(--surface)", borderBottom: "1px solid var(--line)" }}>
          <div style={{ maxWidth: 1240, margin: "0 auto", padding: "clamp(60px,8vw,100px) clamp(20px,4vw,40px) clamp(40px,5vw,60px)" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 14 }}>
              <span style={{ width: 22, height: 1.5, background: "var(--gold)" }} />
              <span style={{ font: "600 11px var(--font-grotesk)", letterSpacing: ".26em", color: "var(--green)" }}>OUR DEVELOPMENTS</span>
            </div>
            <div aria-hidden="true" style={{ font: "800 clamp(32px,5vw,58px)/1.04 var(--font-jakarta)", letterSpacing: "-.02em", color: "var(--ink)" }}>
              Homes built to last.
            </div>
            <p style={{ margin: "16px 0 0", font: "500 clamp(15px,1.5vw,17px)/1.6 var(--font-jakarta)", color: "var(--body)", maxWidth: 500 }}>
              From ready-to-move residences to projects rising now — each built to the Volttam standard and finished in Volttam paint.
            </p>
          </div>
        </div>

        {/* Property grid skeleton */}
        <div style={{ maxWidth: 1240, margin: "0 auto", padding: "clamp(48px,6vw,80px) clamp(20px,4vw,40px)" }}>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(320px,1fr))", gap: "clamp(20px,2.5vw,32px)" }}>
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} style={{ background: "#fff", border: "1px solid var(--line)", borderRadius: 22, overflow: "hidden", boxShadow: "0 20px 40px -28px rgba(14,58,36,.3)" }}>
                <div className="skeleton" style={{ aspectRatio: "4/3", borderRadius: 0 }} />
                <div style={{ padding: "20px 20px 22px" }}>
                  <div className="skeleton" style={{ width: "70%", height: 16, borderRadius: 4, marginBottom: 8 }} />
                  <div className="skeleton" style={{ width: "45%", height: 12, borderRadius: 4, marginBottom: 16 }} />
                  <div style={{ display: "flex", justifyContent: "space-between" }}>
                    <div className="skeleton" style={{ width: 80, height: 18, borderRadius: 4 }} />
                    <div className="skeleton" style={{ width: 90, height: 14, borderRadius: 4 }} />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
