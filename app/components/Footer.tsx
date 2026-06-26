import Image from "next/image";
import Link from "next/link";

export default function Footer() {
  return (
    <footer style={{ background: "var(--green-deep)", color: "rgba(255,255,255,.7)" }}>
      <div
        style={{
          maxWidth: 1240,
          margin: "0 auto",
          padding: "clamp(48px,6vw,76px) clamp(20px,4vw,40px) 30px",
          display: "flex",
          flexWrap: "wrap",
          gap: "clamp(28px,4vw,60px)",
        }}
      >
        {/* Brand */}
        <div style={{ flex: "1 1 280px", minWidth: 240 }}>
          <Image src="/assets/logo-lockup.png" alt="Volttam — Built Strong, Built Volttam" width={160} height={64} style={{ height: 64, width: "auto", display: "block" }} />
          <p style={{ margin: "18px 0 0", font: "500 14px/1.6 var(--font-jakarta)", color: "rgba(255,255,255,.62)", maxWidth: 300 }}>
            Premium paint solutions and landmark real estate, under one trusted brand.
          </p>
        </div>

        {/* Products */}
        <div style={{ flex: "0 1 150px", minWidth: 130 }}>
          <div style={{ font: "700 12px var(--font-grotesk)", letterSpacing: ".16em", color: "#fff", marginBottom: 16 }}>PRODUCTS</div>
          <div style={{ display: "flex", flexDirection: "column", gap: 11, font: "500 14px var(--font-jakarta)", color: "rgba(255,255,255,.66)" }}>
            {["Screeding Paint", "Emulsion Paint", "Matt & Satin", "Real Estate"].map((item) => (
              <Link key={item} href="#paint" style={{ color: "rgba(255,255,255,.66)" }}>{item}</Link>
            ))}
          </div>
        </div>

        {/* Company */}
        <div style={{ flex: "0 1 150px", minWidth: 130 }}>
          <div style={{ font: "700 12px var(--font-grotesk)", letterSpacing: ".16em", color: "#fff", marginBottom: 16 }}>COMPANY</div>
          <div style={{ display: "flex", flexDirection: "column", gap: 11, font: "500 14px var(--font-jakarta)", color: "rgba(255,255,255,.66)" }}>
            <Link href="#why" style={{ color: "rgba(255,255,255,.66)" }}>About</Link>
            <Link href="#properties" style={{ color: "rgba(255,255,255,.66)" }}>Developments</Link>
            <Link href="#contact" style={{ color: "rgba(255,255,255,.66)" }}>Careers</Link>
            <Link href="#contact" style={{ color: "rgba(255,255,255,.66)" }}>Contact</Link>
          </div>
        </div>

        {/* Contact */}
        <div style={{ flex: "0 1 210px", minWidth: 180 }}>
          <div style={{ font: "700 12px var(--font-grotesk)", letterSpacing: ".16em", color: "#fff", marginBottom: 16 }}>CONTACT</div>
          <div style={{ display: "flex", flexDirection: "column", gap: 11, font: "500 14px var(--font-jakarta)", color: "rgba(255,255,255,.66)" }}>
            <span>+234 812 345 6789</span>
            <span>hello@volttam.com</span>
            <span>123 Admiralty Way, Lekki,<br />Lagos, Nigeria</span>
          </div>
        </div>
      </div>

      <div style={{ borderTop: "1px solid rgba(255,255,255,.1)" }}>
        <div
          style={{
            maxWidth: 1240,
            margin: "0 auto",
            padding: "20px clamp(20px,4vw,40px)",
            display: "flex",
            flexWrap: "wrap",
            justifyContent: "space-between",
            gap: 12,
            font: "500 12px var(--font-grotesk)",
            color: "rgba(255,255,255,.45)",
          }}
        >
          <span>© 2026 Volttam. All rights reserved.</span>
          <span style={{ display: "flex", gap: 20 }}>
            <Link href="#top" style={{ color: "rgba(255,255,255,.45)" }}>Privacy</Link>
            <Link href="#top" style={{ color: "rgba(255,255,255,.45)" }}>Terms</Link>
            <Link href="#top" style={{ color: "rgba(255,255,255,.45)" }}>Cookies</Link>
          </span>
        </div>
      </div>
    </footer>
  );
}
