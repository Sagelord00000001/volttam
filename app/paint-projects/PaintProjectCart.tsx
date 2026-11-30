"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useCart } from "@/app/components/useCart";
import { trackEvent } from "@/lib/analytics";
import { MAX_ORDER_BUCKETS } from "@/lib/pricing";
import styles from "./paint-projects.module.css";

type Props = {
  productId: string;
  name: string;
  price: string;
};

/**
 * Optional small-quantity cart control for the paint range.
 *
 * Requesting a quote remains the main path. This control is for visitors who
 * already know the product and quantity they want, or who want to order a
 * small amount. The cart then carries those selections into the quote request.
 */
export default function PaintProjectCart({ productId, name, price }: Props) {
  const { items, add } = useCart();
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);
  const addedTimer = useRef<number | null>(null);

  const inCart = items.find((item) => item.productId === productId)?.qty ?? 0;

  useEffect(() => {
    return () => {
      if (addedTimer.current !== null) {
        window.clearTimeout(addedTimer.current);
      }
    };
  }, []);

  const setQuantity = (next: number) => {
    setQty(Math.min(MAX_ORDER_BUCKETS, Math.max(1, next)));
    setAdded(false);
  };

  const handleAdd = () => {
    add({ productId, name, price }, qty);
    trackEvent("add_to_cart", {
      item_name: name,
      quantity: qty,
      item_list_name: "paint-projects",
    });

    setAdded(true);
    if (addedTimer.current !== null) {
      window.clearTimeout(addedTimer.current);
    }
    addedTimer.current = window.setTimeout(() => setAdded(false), 2400);
  };

  return (
    <div className={styles.purchase}>
      <p className={styles.purchaseOption}>Need a small quantity?</p>
      <div className={styles.qtyRow}>
        <span className={styles.qtyLabel}>Quantity</span>
        <div className={styles.qtyControl}>
          <button
            type="button"
            className={styles.qtyButton}
            onClick={() => setQuantity(qty - 1)}
            disabled={qty <= 1}
            aria-label={`Decrease quantity of ${name}`}
          >
            −
          </button>
          <input
            className={styles.qtyInput}
            type="number"
            inputMode="numeric"
            min={1}
            max={MAX_ORDER_BUCKETS}
            value={qty}
            onChange={(event) => {
              const next = Number.parseInt(event.target.value, 10);
              if (Number.isFinite(next)) setQuantity(next);
            }}
            aria-label={`Quantity of ${name}`}
          />
          <button
            type="button"
            className={styles.qtyButton}
            onClick={() => setQuantity(qty + 1)}
            disabled={qty >= MAX_ORDER_BUCKETS}
            aria-label={`Increase quantity of ${name}`}
          >
            +
          </button>
        </div>
      </div>

      <button
        type="button"
        className={`${styles.addToCart}${added ? ` ${styles.addToCartAdded}` : ""}`}
        onClick={handleAdd}
        aria-live="polite"
      >
        {added ? "Added to cart ✓" : "Add to cart"}
      </button>

      {inCart > 0 && (
        <div className={styles.cartMeta}>
          <span>
            In cart: <strong>{inCart}</strong>
          </span>
          <Link href="/cart">
            View cart <span aria-hidden="true">→</span>
          </Link>
        </div>
      )}
    </div>
  );
}
