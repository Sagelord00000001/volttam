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
export default function GoogleTag() {
  useEffect(() => {
    if (!GTM_ID) return;

    // Already present (e.g. Fast Refresh remount) — do not duplicate the tag.
    if (document.getElementById("volttam-gtm")) return;

    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push({ "gtm.start": Date.now(), event: "gtm.js" });

    const script = document.createElement("script");
    script.id = "volttam-gtm";
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtm.js?id=${encodeURIComponent(GTM_ID)}`;

    // Reuse the per-request nonce that Next.js already placed on its scripts.
    const nextNonce = document.querySelector<HTMLScriptElement>("script[nonce]")?.nonce;
    if (nextNonce) script.nonce = nextNonce;

    document.head.appendChild(script);
  }, []);

  return null;
}
