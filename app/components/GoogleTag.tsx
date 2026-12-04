"use client";

import { useEffect } from "react";
import { GTM_ID } from "@/lib/gtm";

type NonceWindow = Window & {
  __volttam_nonce?: string;
  __volttam_ce_patched?: boolean;
};

/**
 * Patches `document.createElement` so every script GTM injects afterwards
 * inherits the document's CSP nonce. Installing this from a client effect
 * replaces the old inline bootstrap script, which React warns about when it is
 * rendered inside a component during client-side rendering.
 */
function installNonceBootstrap(win: NonceWindow) {
  if (win.__volttam_ce_patched) return;
  win.__volttam_ce_patched = true;

  const originalCreateElement = document.createElement.bind(document) as (
    tagName: string,
    options?: ElementCreationOptions,
  ) => HTMLElement;

  document.createElement = ((tagName: string, options?: ElementCreationOptions) => {
    const element = originalCreateElement(tagName, options);
    if (tagName.toLowerCase() === "script") {
      const activeNonce = win.__volttam_nonce;
      if (activeNonce) {
        (element as HTMLScriptElement).nonce = activeNonce;
        element.setAttribute("nonce", activeNonce);
      }
    }
    return element;
  }) as typeof document.createElement;
}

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

    const win = typeof window !== "undefined" ? (window as NonceWindow) : undefined;
    if (!win) return;

    // Prefer the nonce already on the live document: on client-side navigation
    // the server prop belongs to the RSC request, while the document keeps the
    // CSP nonce from the initial page load.
    const activeNonce =
      document.querySelector<HTMLScriptElement>("script[nonce]")?.nonce ||
      win.__volttam_nonce ||
      nonce ||
      "";

    if (activeNonce) {
      win.__volttam_nonce = activeNonce;
      installNonceBootstrap(win);
    }

    // Already present (e.g. Fast Refresh remount) — do not duplicate the tag.
    if (document.getElementById("volttam-gtm")) return;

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
