import Header from "@/app/components/Header";
import Footer from "@/app/components/Footer";

export default function Loading() {
  return (
    <>
      <Header />
      <main>
        {/* Breadcrumb */}
        <div style={{ borderBottom: "1px solid var(--line)", background: "var(--surface)" }}>
          <div style={{ maxWidth: 1240, margin: "0 auto", padding: "14px clamp(20px,4vw,40px)" }}>
            <div className="skeleton" style={{ width: 220, height: 13, borderRadius: 4 }} />
          </div>
        </div>

        {/* Gallery */}
        <div style={{ maxWidth: 1240, margin: "0 auto", padding: "clamp(24px,3vw,36px) clamp(20px,4vw,40px) 0" }}>
          <div className="skeleton" style={{ width: "100%", aspectRatio: "16/8", borderRadius: 20 }} />
        </div>

        {/* Content */}
        <div style={{ maxWidth: 1240, margin: "0 auto", padding: "clamp(36px,5vw,60px) clamp(20px,4vw,40px)" }}>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "clamp(36px,5vw,64px)", alignItems: "flex-start" }}>
            {/* Left */}
            <div style={{ flex: "1 1 380px", minWidth: 300 }}>
              <div className="skeleton" style={{ width: 140, height: 22, borderRadius: 20, marginBottom: 18 }} />
              <div className="skeleton" style={{ width: "70%", height: 38, borderRadius: 6, marginBottom: 16 }} />
              <div className="skeleton" style={{ width: 160, height: 30, borderRadius: 6, marginBottom: 20 }} />
              <div className="skeleton" style={{ width: "100%", height: 14, borderRadius: 4, marginBottom: 8 }} />
              <div className="skeleton" style={{ width: "90%", height: 14, borderRadius: 4, marginBottom: 8 }} />
              <div className="skeleton" style={{ width: "60%", height: 14, borderRadius: 4 }} />

              <div style={{ display: "flex", flexWrap: "wrap", gap: 10, marginTop: 28 }}>
                {Array.from({ length: 3 }).map((_, i) => (
                  <div key={i} className="skeleton" style={{ flex: 1, minWidth: 80, height: 60, borderRadius: 14 }} />
                ))}
              </div>

              <div style={{ marginTop: 28 }}>
                <div className="skeleton" style={{ width: 90, height: 12, borderRadius: 4, marginBottom: 14 }} />
                <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                  {Array.from({ length: 5 }).map((_, i) => (
                    <div key={i} className="skeleton" style={{ width: 90, height: 32, borderRadius: 30 }} />
                  ))}
                </div>
              </div>
            </div>

            {/* Right — CTA card */}
            <div style={{ flex: "0 1 320px", minWidth: 280 }}>
              <div style={{ background: "#fff", border: "1px solid var(--line)", borderRadius: 22, padding: 26, boxShadow: "0 24px 50px -30px rgba(14,58,36,.3)" }}>
                <div className="skeleton" style={{ width: 100, height: 12, borderRadius: 4, marginBottom: 10 }} />
                <div className="skeleton" style={{ width: "80%", height: 20, borderRadius: 4, marginBottom: 20 }} />
                <div className="skeleton" style={{ width: "100%", height: 48, borderRadius: 14, marginBottom: 10 }} />
                <div className="skeleton" style={{ width: "100%", height: 48, borderRadius: 14 }} />
              </div>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
