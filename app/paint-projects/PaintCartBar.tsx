"use client";

import Link from "next/link";
import { formatNaira, useCart } from "@/app/components/useCart";
import styles from "./paint-projects.module.css";

/**
 * Persistent cart shortcut for the paint range.
 *
 * The quote form remains the primary path, but visitors who add a small
 * quantity while scrolling should not have to find the header cart icon. This
 * bar appears only after something has been added and leads to the cart, where
 * the visitor can request a quote or send the selection on WhatsApp.
 */
export default function PaintCartBar() {
  const { count, subtotal } = useCart();

  if (count === 0) return null;

  return (
    <>
      <div className={styles.cartBarSpacer} aria-hidden="true" />
      <aside className={styles.cartBar} aria-label="Cart shortcut">
        <div className={styles.cartBarSummary} aria-live="polite">
          <span className={styles.cartBarCount}>
            {count} item{count === 1 ? "" : "s"} · est. subtotal
          </span>
          <strong className={styles.cartBarTotal}>{formatNaira(subtotal)}</strong>
        </div>
        <Link href="/cart" className={styles.cartBarButton}>
          Review cart <span aria-hidden="true">→</span>
        </Link>
      </aside>
    </>
  );
}
