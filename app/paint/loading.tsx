import Header from "@/app/components/Header";
import Footer from "@/app/components/Footer";

export default function Loading() {
  return (
    <>
      <Header />
      <main>
        {/* Hero — identical to the real page, no data dependency */}
        <div style={{ background: "var(--green-deep)", color: "#fff" }}>
          <div style={{ maxWidth: 1240, margin: "0 auto", padding: "clamp(60px,8vw,100px) clamp(20px,4vw,40px) clamp(40px,5vw,60px)" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 14 }}>
              <span style={{ width: 22, height: 1.5, background: "var(--gold)" }} />
              <span style={{ font: "600 11px var(--font-grotesk)", letterSpacing: ".26em", color: "var(--gold-lt)" }}>VOLTTAM PAINT</span>
            </div>
            <div aria-hidden="true" style={{ font: "800 clamp(32px,5vw,58px)/1.04 var(--font-jakarta)", letterSpacing: "-.02em", color: "#fff", maxWidth: 700 }}>
              The paint that protects the build.
            </div>
            <p style={{ margin: "16px 0 0", font: "500 clamp(15px,1.5vw,17px)/1.6 var(--font-jakarta)", color: "rgba(255,255,255,.78)", maxWidth: 500 }}>
              Professional-grade finishes engineered for Nigerian conditions. The same coatings on every Volttam residence, now available for your projects.
            </p>
          </div>
        </div>

        {/* Product grid skeleton */}
        <div style={{ maxWidth: 1240, margin: "0 auto", padding: "clamp(48px,6vw,80px) clamp(20px,4vw,40px)" }}>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(280px,1fr))", gap: "clamp(20px,2.5vw,32px)" }}>
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} style={{ background: "#fff", border: "1px solid var(--line)", borderRadius: 22, overflow: "hidden", boxShadow: "0 16px 36px -26px rgba(14,58,36,.3)" }}>
                <div className="skeleton" style={{ height: 120, borderRadius: 0 }} />
                <div style={{ padding: "20px 20px 24px" }}>
                  <div className="skeleton" style={{ width: "60%", height: 12, borderRadius: 4, marginBottom: 12 }} />
                  <div className="skeleton" style={{ width: "100%", height: 14, borderRadius: 4, marginBottom: 6 }} />
                  <div className="skeleton" style={{ width: "85%", height: 14, borderRadius: 4 }} />
                  <div style={{ display: "flex", gap: 6, marginTop: 16 }}>
                    <div className="skeleton" style={{ width: 60, height: 24, borderRadius: 20 }} />
                    <div className="skeleton" style={{ width: 70, height: 24, borderRadius: 20 }} />
                  </div>
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginTop: 20, paddingTop: 16, borderTop: "1px solid var(--line)" }}>
                    <div className="skeleton" style={{ width: 70, height: 20, borderRadius: 4 }} />
                    <div className="skeleton" style={{ width: 100, height: 36, borderRadius: 12 }} />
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
