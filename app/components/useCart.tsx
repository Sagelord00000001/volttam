"use client";

import { useSyncExternalStore } from "react";
import {
  BUCKET_LITRES,
  BULK_DISCOUNT_MIN_BUCKETS,
  BULK_DISCOUNT_RATE,
  MAX_ORDER_BUCKETS,
  calculateOrder,
  formatNaira,
  unitPriceFor,
} from "@/lib/pricing";

export { formatNaira, parsePrice } from "@/lib/pricing";

export const CART_KEY = "volttam-cart";

export type CartItem = {
  productId: string;
  name: string;
  price: string;
  qty: number;
};

const EMPTY: CartItem[] = [];
const listeners = new Set<() => void>();
let snapshot: CartItem[] | null = null;

function load(): CartItem[] {
  try {
    const raw = localStorage.getItem(CART_KEY);
    if (!raw) return EMPTY;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : EMPTY;
  } catch {
    return EMPTY;
  }
}

function getSnapshot(): CartItem[] {
  if (snapshot === null) snapshot = load();
  return snapshot;
}

function getServerSnapshot(): CartItem[] {
  return EMPTY;
}

function subscribe(callback: () => void) {
  listeners.add(callback);
  return () => {
    listeners.delete(callback);
  };
}

function setStore(next: CartItem[]) {
  snapshot = next;
  try {
    localStorage.setItem(CART_KEY, JSON.stringify(next));
  } catch {
    /* ignore storage quota / privacy errors */
  }
  listeners.forEach((listener) => listener());
}

export function buildQuoteMessage(items: CartItem[]): string {
  const pricing = calculateOrder(items);
  const lines = items.map(
    (it) =>
      `• ${it.qty} × ${it.name} — ${formatNaira(unitPriceFor(it))} per ${BUCKET_LITRES}-litre bucket`,
  );
  return [
    "PAINT ORDER REQUEST",
    ...lines,
    "",
    `${pricing.bucketCount} bucket${pricing.bucketCount === 1 ? "" : "s"} total`,
    `Subtotal (est.): ${formatNaira(pricing.subtotal)}`,
    ...(pricing.qualifiesForBulkDiscount
      ? [
          `Bulk discount (${Math.round(BULK_DISCOUNT_RATE * 100)}%, ${BULK_DISCOUNT_MIN_BUCKETS}+ buckets): -${formatNaira(pricing.discountAmount)}`,
          `Total payable: ${formatNaira(pricing.total)}`,
        ]
      : [
          `Bulk discount: none (standard prices apply below ${BULK_DISCOUNT_MIN_BUCKETS} buckets)`,
          `Total payable: ${formatNaira(pricing.total)}`,
        ]),
  ].join("\n");
}

export function useCart() {
  const items = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  const add = (item: Omit<CartItem, "qty">, qty = 1) => {
    const prev = getSnapshot();
    const existing = prev.find((it) => it.productId === item.productId);
    if (existing) {
      setStore(
        prev.map((it) =>
          it.productId === item.productId
            ? { ...it, qty: Math.min(MAX_ORDER_BUCKETS, it.qty + qty) }
            : it,
        ),
      );
    } else {
      setStore([...prev, { ...item, qty: Math.max(1, qty) }]);
    }
  };

  const setQty = (productId: string, qty: number) => {
    const prev = getSnapshot();
    setStore(
      qty <= 0
        ? prev.filter((it) => it.productId !== productId)
        : prev.map((it) =>
            it.productId === productId
              ? { ...it, qty: Math.min(MAX_ORDER_BUCKETS, qty) }
              : it,
          ),
    );
  };

  const remove = (productId: string) => {
    setStore(getSnapshot().filter((it) => it.productId !== productId));
  };

  const clear = () => setStore([]);

  const pricing = calculateOrder(items);

  return {
    items,
    count: pricing.bucketCount,
    subtotal: pricing.subtotal,
    pricing,
    add,
    setQty,
    remove,
    clear,
  };
}