"use client";

import { useState, FormEvent } from "react";
import { trackEvent } from "@/lib/analytics";

type NewsletterSectionProps = {
  /** Attribution only — never changes where the form submits. */
  source?: string;
  articleSlug?: string;
  heading?: string;
  description?: string;
};

export default function NewsletterSection({
  source = "newsletter",
  articleSlug,
  heading = "Be first to know.",
  description = "Get early access to new property launches, exclusive paint collections and Volttam news — including the upcoming Aurora Heights release.",
}: NewsletterSectionProps) {
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [website, setWebsite] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!email) return;
    setStatus("loading");
    try {
      const res = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email,
          name,
          honeypot: website,
          source,
          articleSlug,
          consent: true,
        }),
      });
      if (!res.ok) throw new Error();
      trackEvent("newsletter_submit", {
        source,
        article_slug: articleSlug || "",
      });
      setStatus("success");
    } catch {
      setStatus("error");
    }
  };

  return (
    <section style={{ background: "var(--green-deep)", borderTop: "1px solid rgba(255,255,255,.06)" }}>
      <div
        style={{
          maxWidth: 1240,
          margin: "0 auto",
          padding: "clamp(56px,7vw,86px) clamp(20px,4vw,40px)",
          display: "flex",
          flexWrap: "wrap",
          alignItems: "center",
          gap: "clamp(28px,4vw,56px)",
        }}
      >
        {/* Copy */}
        <div style={{ flex: "1 1 320px", minWidth: 280 }}>
          <div style={{ font: "700 11px var(--font-grotesk)", letterSpacing: ".26em", color: "var(--gold-lt)", marginBottom: 12 }}>
            STAY UPDATED
          </div>
          <h2 style={{ margin: 0, font: "800 clamp(24px,3.4vw,38px)/1.08 var(--font-jakarta)", letterSpacing: "-.02em", color: "#fff" }}>
            {heading}
          </h2>
          <p style={{ margin: "12px 0 0", font: "500 15px/1.6 var(--font-jakarta)", color: "rgba(255,255,255,.72)", maxWidth: 380 }}>
            {description}
          </p>
        </div>

        {/* Form */}
        <div style={{ flex: "1 1 360px", minWidth: 300 }}>
          {status === "success" ? (
            <div style={{ padding: "28px 24px", borderRadius: 18, background: "rgba(255,255,255,.06)", border: "1px solid rgba(255,255,255,.12)", textAlign: "center" }}>
              <div style={{ fontSize: 32, marginBottom: 10 }}>✓</div>
              <div style={{ font: "700 17px var(--font-jakarta)", color: "#fff", marginBottom: 6 }}>You&apos;re on the list!</div>
              <div style={{ font: "500 14px var(--font-jakarta)", color: "rgba(255,255,255,.65)" }}>We&apos;ll be in touch with the latest from Volttam.</div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              <input
                type="text"
                name="website"
                value={website}
                onChange={(e) => setWebsite(e.target.value)}
                tabIndex={-1}
                autoComplete="off"
                aria-hidden="true"
                style={{ position: "absolute", left: "-9999px", width: 1, height: 1, opacity: 0, pointerEvents: "none" }}
              />
              <input
                type="text"
                placeholder="Your name (optional)"
                value={name}
                onChange={(e) => setName(e.target.value)}
                style={{ padding: "13px 16px", borderRadius: 12, border: "1px solid rgba(255,255,255,.15)", background: "rgba(255,255,255,.08)", color: "#fff", font: "500 15px var(--font-jakarta)", outline: "none" }}
              />
              <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
                <input
                  type="email"
                  placeholder="your@email.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  style={{ flex: 1, minWidth: 200, padding: "13px 16px", borderRadius: 12, border: "1px solid rgba(255,255,255,.15)", background: "rgba(255,255,255,.08)", color: "#fff", font: "500 15px var(--font-jakarta)", outline: "none" }}
                />
                <button
                  type="submit"
                  disabled={status === "loading"}
                  style={{ padding: "13px 22px", borderRadius: 12, border: "none", background: "linear-gradient(180deg,var(--gold-lt),var(--gold))", color: "#231703", font: "700 14px var(--font-jakarta)", cursor: "pointer", whiteSpace: "nowrap", flexShrink: 0 }}
                >
                  {status === "loading" ? "…" : "Subscribe"}
                </button>
              </div>
              {status === "error" && (
                <div style={{ font: "500 13px var(--font-jakarta)", color: "rgba(255,120,120,.9)" }}>
                  Something went wrong. Please try again.
                </div>
              )}
              <div style={{ font: "500 12px var(--font-jakarta)", color: "rgba(255,255,255,.6)" }}>
                No spam. Unsubscribe any time.
              </div>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
