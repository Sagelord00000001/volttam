import Image from "next/image";
import Link from "next/link";
import { headers } from "next/headers";
import { resolveSiteMode, siteUrl } from "@/lib/site";

export default async function Footer() {
  const host = (await headers()).get('host');
  const mode = resolveSiteMode(host);
  const sisterLabel = mode === 'paint' ? 'Volttam Homes' : 'Volttam Paint';
  const sisterHref = mode === 'paint' ? siteUrl('home') : siteUrl('paint');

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
          <Image src="/assets/logo-lockup.png" alt="Volttam — Built Strong, Built Volttam" width={113} height={64} style={{ display: "block" }} />
          <p style={{ margin: "18px 0 0", font: "500 14px/1.6 var(--font-jakarta)", color: "rgba(255,255,255,.62)", maxWidth: 300 }}>
            Premium paint solutions and landmark real estate, under one trusted brand.
          </p>
        </div>

        {/* Products */}
        <div style={{ flex: "0 1 150px", minWidth: 130 }}>
          <div style={{ font: "700 12px var(--font-grotesk)", letterSpacing: ".16em", color: "#fff", marginBottom: 16 }}>PRODUCTS</div>
          <div style={{ display: "flex", flexDirection: "column", gap: 11, font: "500 14px var(--font-jakarta)", color: "rgba(255,255,255,.66)" }}>
            <Link href="/paint#screeding" style={{ color: "rgba(255,255,255,.66)" }}>Screeding Paint</Link>
            <Link href="/paint#emulsion" style={{ color: "rgba(255,255,255,.66)" }}>Emulsion Paint</Link>
            <Link href="/paint#matt" style={{ color: "rgba(255,255,255,.66)" }}>Matt &amp; Satin</Link>
            <Link href="/paint-projects" style={{ color: "rgba(255,255,255,.66)" }}>Paint Projects</Link>
            <Link href="/properties" style={{ color: "rgba(255,255,255,.66)" }}>Real Estate</Link>
          </div>
        </div>

        {/* Company */}
        <div style={{ flex: "0 1 150px", minWidth: 130 }}>
          <div style={{ font: "700 12px var(--font-grotesk)", letterSpacing: ".16em", color: "#fff", marginBottom: 16 }}>COMPANY</div>
          <div style={{ display: "flex", flexDirection: "column", gap: 11, font: "500 14px var(--font-jakarta)", color: "rgba(255,255,255,.66)" }}>
            <Link href="/about" style={{ color: "rgba(255,255,255,.66)" }}>About</Link>
            <Link href="/journal" style={{ color: "rgba(255,255,255,.66)" }}>Journal</Link>
            <Link href="/faq" style={{ color: "rgba(255,255,255,.66)" }}>FAQ</Link>
            <Link href="/properties" style={{ color: "rgba(255,255,255,.66)" }}>Developments</Link>
            {/* Careers page not live yet
            <Link href="/contact" style={{ color: "rgba(255,255,255,.66)" }}>Careers</Link>
            */}
            <Link href="/contact" style={{ color: "rgba(255,255,255,.66)" }}>Contact</Link>
          </div>
        </div>

        {/* Contact */}
        <div style={{ flex: "0 1 210px", minWidth: 180 }}>
          <div style={{ font: "700 12px var(--font-grotesk)", letterSpacing: ".16em", color: "#fff", marginBottom: 16 }}>CONTACT</div>
          <div style={{ display: "flex", flexDirection: "column", gap: 11, font: "500 14px var(--font-jakarta)", color: "rgba(255,255,255,.66)" }}>
            <span>+234 812 694 9927</span>
            <span>hello@volttam.com</span>
            <span>Beside Lekki Gardens Phase 4,<br />Ajah, Lekki-Epe Expressway, Lagos</span>
          </div>
          {/* Social links */}
          <div style={{ display: "flex", gap: 10, marginTop: 20 }}>
            {[
              {
                label: "Instagram",
                href: "https://instagram.com/volttam",
                icon: (
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                    <rect x="2" y="2" width="20" height="20" rx="5" ry="5"/>
                    <circle cx="12" cy="12" r="4"/>
                    <circle cx="17.5" cy="6.5" r="0.5" fill="currentColor" stroke="none"/>
                  </svg>
                ),
              },
              {
                label: "Facebook",
                href: "https://facebook.com/volttam",
                icon: (
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"/>
                  </svg>
                ),
              },
              {
                label: "X (Twitter)",
                href: "https://x.com/volttam",
                icon: (
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/>
                  </svg>
                ),
              },
              {
                label: "LinkedIn",
                href: "https://linkedin.com/company/volttam",
                icon: (
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6zM2 9h4v12H2z"/>
                    <circle cx="4" cy="4" r="2"/>
                  </svg>
                ),
              },
            ].map(({ label, href, icon }) => (
              <a
                key={label}
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={label}
                style={{
                  width: 36,
                  height: 36,
                  borderRadius: 10,
                  background: "rgba(255,255,255,.08)",
                  border: "1px solid rgba(255,255,255,.12)",
                  display: "grid",
                  placeItems: "center",
                  color: "rgba(255,255,255,.65)",
                  transition: "background .2s, color .2s",
                }}
              >
                {icon}
              </a>
            ))}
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
            color: "rgba(255,255,255,.6)",
          }}
        >
          <span>© 2026 Volttam. All rights reserved.</span>
          <span style={{ display: "flex", gap: 20 }}>
            <Link href="/privacy" style={{ color: "rgba(255,255,255,.6)" }}>Privacy</Link>
            <Link href="/terms" style={{ color: "rgba(255,255,255,.6)" }}>Terms</Link>
            <Link href="/cookies" style={{ color: "rgba(255,255,255,.6)" }}>Cookies</Link>
            <a href={sisterHref} rel="noopener noreferrer" style={{ color: "rgba(255,255,255,.6)" }}>
              Also: {sisterLabel}
            </a>
          </span>
        </div>
      </div>
    </footer>
  );
}
