"use client";

import Link from "next/link";
import { createPortal } from "react-dom";
import { useCallback, useEffect, useRef, useState } from "react";
import { BulkOrderOfferCard } from "@/app/components/BulkOrderOffer";
import {
  BULK_DISCOUNT_MIN_BUCKETS,
  BULK_DISCOUNT_RATE,
  BULK_OFFER,
} from "@/lib/pricing";
import { trackEvent } from "@/lib/analytics";
import styles from "./BulkOrderPopup.module.css";

const STORAGE_KEY = "volttam_bulk_offer_popup_seen";
const COOKIE_KEY = "volttam_cookie_consent";
const SHOW_DELAY_MS = 2200;

type DismissReason = "close" | "backdrop" | "escape";

function rememberOfferSeen() {
  try {
    window.sessionStorage.setItem(STORAGE_KEY, "1");
  } catch {
    /* session storage is optional */
  }
}

/**
 * Dismissible bulk-discount popup for the two paint surfaces.
 *
 * It reuses the approved BulkOrderOffer card, shows once per browsing session,
 * and stays below the cookie notice (z-index 100) so consent controls remain
 * usable. The card reserves extra bottom space while that notice is visible.
 */
export default function BulkOrderPopup() {
  const [open, setOpen] = useState(false);
  const [cookieNoticeActive, setCookieNoticeActive] = useState(false);
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    let seen = false;
    try {
      seen = window.sessionStorage.getItem(STORAGE_KEY) === "1";
    } catch {
      seen = false;
    }
    if (seen) return;

    const timer = window.setTimeout(() => {
      rememberOfferSeen();
      setOpen(true);
    }, SHOW_DELAY_MS);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    const checkCookieNotice = () => {
      try {
        setCookieNoticeActive(!window.localStorage.getItem(COOKIE_KEY));
      } catch {
        setCookieNoticeActive(false);
      }
    };

    checkCookieNotice();
    window.addEventListener("volttam:consent", checkCookieNotice);
    return () => window.removeEventListener("volttam:consent", checkCookieNotice);
  }, []);

  const dismiss = useCallback((reason: DismissReason) => {
    rememberOfferSeen();
    setOpen(false);
    trackEvent("bulk_offer_popup_dismiss", {
      reason,
      discount_percent: Math.round(BULK_DISCOUNT_RATE * 100),
      minimum_buckets: BULK_DISCOUNT_MIN_BUCKETS,
    });
  }, []);

  useEffect(() => {
    if (!open) return;

    const previousFocus =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;
    const dialog = dialogRef.current;

    trackEvent("bulk_offer_popup_view", {
      discount_percent: Math.round(BULK_DISCOUNT_RATE * 100),
      minimum_buckets: BULK_DISCOUNT_MIN_BUCKETS,
    });
    closeRef.current?.focus();

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        dismiss("escape");
        return;
      }

      if (event.key !== "Tab" || !dialog) return;

      const focusable = Array.from(
        dialog.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])',
        ),
      ).filter((node) => node.offsetParent !== null);

      if (focusable.length === 0) return;

      const first = focusable[0];
      const last = focusable[focusable.length - 1];

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      previousFocus?.focus();
    };
  }, [open, dismiss]);

  if (!open) return null;

  return createPortal(
    <div
      className={`${styles.overlay} ${
        cookieNoticeActive ? styles.overlayWithCookie : ""
      }`}
      onClick={(event) => {
        if (event.target === event.currentTarget) dismiss("backdrop");
      }}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-label={`Bulk order offer: ${BULK_OFFER.headline} on orders of ${BULK_DISCOUNT_MIN_BUCKETS} buckets or more`}
        className={styles.dialog}
      >
        <button
          ref={closeRef}
          type="button"
          onClick={() => dismiss("close")}
          className={styles.close}
          aria-label="Close bulk order offer"
        >
          <span aria-hidden="true">×</span>
        </button>

        <BulkOrderOfferCard compact opaque>
          <div className={styles.actions}>
            <Link
              href="/paint-projects#quote"
              className={styles.primary}
              onClick={() => {
                rememberOfferSeen();
                trackEvent("bulk_offer_popup_cta", {
                  discount_percent: Math.round(BULK_DISCOUNT_RATE * 100),
                  minimum_buckets: BULK_DISCOUNT_MIN_BUCKETS,
                  destination: "paint_projects_quote",
                });
                setOpen(false);
              }}
            >
              Request a bulk quote
            </Link>
            <button
              type="button"
              onClick={() => dismiss("close")}
              className={styles.secondary}
            >
              Maybe later
            </button>
          </div>
        </BulkOrderOfferCard>
      </div>
    </div>,
    document.body,
  );
}
