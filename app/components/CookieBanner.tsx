"use client";

import { useState, useSyncExternalStore } from "react";
import Link from "next/link";

function hasConsent(): boolean {
  try {
    return !!localStorage.getItem("volttam_cookie_consent");
  } catch {
    return true;
  }
}

const subscribe = () => () => {};

export default function CookieBanner() {
  const consent = useSyncExternalStore(
    subscribe,
    hasConsent,
    () => true,
  );
  const [dismissed, setDismissed] = useState(false);

  const visible = !consent && !dismissed;

  const accept = () => {
    try { localStorage.setItem("volttam_cookie_consent", "1"); } catch { /* */ }
    setDismissed(true);
  };

  if (!visible) return null;

  return (
    <div
      role="dialog"
      aria-label="Cookie consent"
      style={{
        position: "fixed",
        bottom: 0,
        left: 0,
        right: 0,
        zIndex: 100,
        background: "var(--green-deep)",
        borderTop: "1px solid rgba(255,255,255,.1)",
        padding: "16px clamp(20px,4vw,40px)",
        display: "flex",
        flexWrap: "wrap",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 14,
      }}
    >
      <p style={{ margin: 0, font: "500 14px/1.55 var(--font-jakarta)", color: "rgba(255,255,255,.82)", maxWidth: 640 }}>
        We use cookies to improve your experience and analyse site usage. By continuing you agree to our{" "}
        <Link href="/cookies" style={{ color: "var(--gold-lt)", textDecoration: "underline" }}>Cookie Policy</Link>
        {" "}and{" "}
        <Link href="/privacy" style={{ color: "var(--gold-lt)", textDecoration: "underline" }}>Privacy Policy</Link>.
      </p>
      <div style={{ display: "flex", gap: 10, flexShrink: 0 }}>
        <button
          onClick={accept}
          style={{
            padding: "10px 22px",
            borderRadius: 12,
            border: "none",
            background: "linear-gradient(180deg,var(--gold-lt),var(--gold))",
            color: "#231703",
            font: "700 14px var(--font-jakarta)",
            cursor: "pointer",
            whiteSpace: "nowrap",
          }}
        >
          Accept & Continue
        </button>
        <button
          onClick={accept}
          style={{
            padding: "10px 16px",
            borderRadius: 12,
            border: "1px solid rgba(255,255,255,.22)",
            background: "transparent",
            color: "rgba(255,255,255,.7)",
            font: "600 13px var(--font-jakarta)",
            cursor: "pointer",
          }}
        >
          Dismiss
        </button>
      </div>
    </div>
  );
}
