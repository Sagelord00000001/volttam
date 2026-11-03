"use client";

import { useEffect } from "react";
import { GTM_ID } from "@/lib/gtm";

/**
 * Loads the Google Tag Manager container on first render.
 *
 * This mirrors Google's head snippet (`gtm.start` + async `gtm.js`) but is
 * created in JavaScript so it can reuse the per-request CSP nonce that Next.js
 * places on its scripts. It intentionally does not wait for the cookie banner:
 * GTM starts immediately so page views and conversion events are captured from
 * the first visit.
 *
 * The `<noscript>` iframe from Google's snippet is omitted. This is a
 * JavaScript-rendered storefront; the quote form and data-layer events cannot
 * work without JavaScript, so the iframe would add no useful measurement.
 */
export default function GoogleTag({ nonce }: { nonce?: string } = {}) {
  useEffect(() => {
    if (!GTM_ID) return;

    // Already present (e.g. Fast Refresh remount) — do not duplicate the tag.
    if (document.getElementById("volttam-gtm")) return;

    // Resolve the per-request nonce from the server prop, window global, or DOM
    const win = typeof window !== "undefined" ? (window as unknown as { __volttam_nonce?: string }) : undefined;
    const activeNonce =
      nonce ||
      win?.__volttam_nonce ||
      document.querySelector<HTMLScriptElement>("script[nonce]")?.nonce ||
      "";

    if (win && activeNonce) {
      win.__volttam_nonce = activeNonce;
    }

    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push({
      "gtm.start": Date.now(),
      event: "gtm.js",
      ...(activeNonce ? { nonce: activeNonce } : {}),
    });

    const script = document.createElement("script");
    script.id = "volttam-gtm";
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtm.js?id=${encodeURIComponent(GTM_ID)}`;

    // Set both the nonce property and data-nonce attribute so GTM tags
    // and variables can retrieve the nonce even if the browser masks .nonce.
    if (activeNonce) {
      script.nonce = activeNonce;
      script.setAttribute("data-nonce", activeNonce);
    }

    document.head.appendChild(script);
  }, [nonce]);

  return null;
}
