import Image from "next/image";
import Link from "next/link";

export default function HeroSection() {
  return (
    <section
      id="top"
      className="hero-sticky"
      style={{
        position: "relative",
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        background: "radial-gradient(130% 110% at 82% -10%,#f4f9f5 0%,#ffffff 58%)",
      }}
    >
      <div
        className="hero-inner"
        style={{
          maxWidth: 1240,
          margin: "0 auto",
          padding: "84px clamp(20px,4vw,40px) 40px",
          width: "100%",
          display: "flex",
          flexWrap: "wrap",
          alignItems: "center",
          gap: "clamp(28px,4vw,60px)",
        }}
      >
        {/* Left copy */}
        <div className="hero-text" style={{ flex: "1 1 380px", minWidth: 300, maxWidth: 580 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 22 }}>
            <span style={{ font: "700 12px var(--font-grotesk)", letterSpacing: ".12em", color: "var(--gold-text)" }}>READY</span>
            <span style={{ width: 22, height: 1.5, background: "var(--gold)" }} />
            <span style={{ font: "600 11px var(--font-grotesk)", letterSpacing: ".26em", color: "var(--green)" }}>TO MOVE IN</span>
          </div>
          <h1 style={{ margin: 0, font: "800 clamp(40px,6.6vw,78px)/0.98 var(--font-jakarta)", letterSpacing: "-.03em", color: "var(--ink)" }}>
            <span style={{ display: "block" }}>Built Strong.</span>
            <span style={{ display: "block", color: "var(--gold-text)" }}>Built Volttam.</span>
          </h1>
          <p style={{ margin: "22px 0 0", maxWidth: 440, font: "500 clamp(15px,1.5vw,17px)/1.6 var(--font-jakarta)", color: "var(--body)" }}>
            One brand for premium paint and landmark real estate. Engineered, primed and finished to a standard that lasts.
          </p>
          <div className="hero-cta" style={{ display: "flex", flexWrap: "wrap", gap: 12, marginTop: 30 }}>
            <Link href="/properties" style={{ display: "inline-flex", alignItems: "center", gap: 8, padding: "15px 24px", borderRadius: 14, background: "linear-gradient(180deg,var(--gold-lt),var(--gold))", color: "#231703", font: "700 15px var(--font-jakarta)", boxShadow: "0 12px 26px -10px rgba(196,146,43,.55)" }}>
              Explore Properties →
            </Link>
            <Link href="#build" style={{ display: "inline-flex", alignItems: "center", gap: 9, padding: "15px 22px", borderRadius: 14, background: "#fff", border: "1px solid var(--line)", color: "var(--ink)", font: "700 15px var(--font-jakarta)" }}>
              <span style={{ display: "inline-flex", width: 20, height: 20, borderRadius: "50%", background: "var(--green)", color: "#fff", alignItems: "center", justifyContent: "center", fontSize: 9 }}>▶</span>
              Watch the Build
            </Link>
          </div>
          <div style={{ display: "flex", gap: "clamp(18px,3vw,34px)", marginTop: 38 }}>
            {[
              { val: "8+", label: "YEARS" },
              { val: "50K+", label: "CLIENTS" },
              { val: "120+", label: "HOMES" },
            ].map(({ val, label }, i) => (
              <div key={label} style={{ display: "flex", alignItems: "center", gap: "clamp(18px,3vw,34px)" }}>
                {i > 0 && <div style={{ width: 1, background: "var(--line)", alignSelf: "stretch" }} />}
                <div>
                  <div style={{ font: "800 24px var(--font-jakarta)", color: "var(--ink)" }}>{val}</div>
                  <div style={{ font: "600 11px var(--font-grotesk)", letterSpacing: ".1em", color: "var(--muted)", marginTop: 3 }}>{label}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right frame card — completed building */}
        <div className="hero-img-col" style={{ flex: "1 1 380px", minWidth: 300, display: "flex", justifyContent: "center" }}>
          <div
            className="hero-card"
            style={{
              position: "relative",
              width: "min(440px,86vw)",
              aspectRatio: "3/4",
              borderRadius: 26,
              overflow: "hidden",
              background: "#fff",
              boxShadow: "0 50px 90px -34px rgba(14,58,36,.5),0 0 0 1px rgba(14,58,36,.06)",
            }}
          >
            <Image
              src="/frames/f39.jpg"
              alt="Volttam completed residence"
              fill
              priority
              sizes="(max-width: 767px) 86vw, 440px"
              style={{ objectFit: "cover", objectPosition: "center" }}
            />

            {/* FOR SALE badge */}
            <div style={{ position: "absolute", left: 14, top: 14, display: "inline-flex", alignItems: "center", gap: 6, padding: "7px 12px", borderRadius: 30, background: "rgba(255,255,255,.86)", backdropFilter: "blur(6px)", font: "700 10px var(--font-grotesk)", letterSpacing: ".14em", color: "var(--green)" }}>
              ● FOR SALE
            </div>
          </div>
        </div>
      </div>

      {/* Scroll cue to the build animation */}
      <a
        href="#build"
        style={{ position: "absolute", left: "50%", transform: "translateX(-50%)", bottom: 26, display: "flex", flexDirection: "column", alignItems: "center", gap: 7, color: "var(--muted)", textDecoration: "none" }}
      >
        <span style={{ font: "600 10px var(--font-grotesk)", letterSpacing: ".26em" }}>SCROLL TO BUILD</span>
        <span style={{ animation: "cueB 1.6s ease-in-out infinite", fontSize: 17, lineHeight: 1 }}>⌄</span>
      </a>
    </section>
  );
}