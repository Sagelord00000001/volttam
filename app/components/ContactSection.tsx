import Image from "next/image";
import Link from "next/link";

export default function ContactSection() {
  return (
    <section
      id="contact"
      style={{
        maxWidth: 1240,
        margin: "0 auto",
        padding: "clamp(60px,9vw,116px) clamp(20px,4vw,40px)",
      }}
    >
      <div
        style={{
          position: "relative",
          borderRadius: 30,
          overflow: "hidden",
          padding: "clamp(40px,6vw,76px) clamp(26px,5vw,72px)",
          background: "linear-gradient(135deg,#0e3a24 0%,#16542f 55%,#1f7a43 100%)",
        }}
      >
        <div style={{ position: "absolute", right: -40, bottom: -30, height: "clamp(140px,22vw,260px)", opacity: 0.1, pointerEvents: "none" }}>
          <Image
            src="/assets/logo-mark.png"
            alt=""
            width={260}
            height={260}
            style={{ height: "100%", width: "auto" }}
          />
        </div>

        <div style={{ position: "relative", maxWidth: 620 }}>
          <div style={{ font: "700 11px var(--font-grotesk)", letterSpacing: ".26em", color: "var(--gold-lt)" }}>
            LIMITED RELEASE
          </div>
          <h2
            style={{
              margin: "14px 0 0",
              font: "800 clamp(28px,4.4vw,52px)/1.04 var(--font-jakarta)",
              letterSpacing: "-.02em",
              color: "#fff",
            }}
          >
            Ready to build something that lasts?
          </h2>
          <p
            style={{
              margin: "16px 0 0",
              font: "500 clamp(15px,1.6vw,17px)/1.6 var(--font-jakarta)",
              color: "rgba(255,255,255,.82)",
              maxWidth: 480,
            }}
          >
            Reserve a residence or order paint samples—backed by the Volttam quality guarantee.
          </p>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 12, marginTop: 30 }}>
            <Link
              href="/contact"
              style={{
                display: "inline-flex",
                alignItems: "center",
                padding: "15px 26px",
                borderRadius: 14,
                background: "linear-gradient(180deg,var(--gold-lt),var(--gold))",
                color: "#231703",
                font: "700 15px var(--font-jakarta)",
                boxShadow: "0 14px 30px -10px rgba(0,0,0,.4)",
              }}
            >
              Book a Viewing
            </Link>
            <Link
              href="/contact"
              style={{
                display: "inline-flex",
                alignItems: "center",
                padding: "15px 26px",
                borderRadius: 14,
                background: "rgba(255,255,255,.1)",
                border: "1px solid rgba(255,255,255,.32)",
                color: "#fff",
                font: "700 15px var(--font-jakarta)",
              }}
            >
              Order Paint Samples
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
