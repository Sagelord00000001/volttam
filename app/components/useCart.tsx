"use client";

import { useSyncExternalStore } from "react";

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

export function parsePrice(s: string): number {
  const m = s?.match(/[\d.,]+/);
  if (!m) return 0;
  const n = Number(m[0].replace(/,/g, ""));
  return Number.isFinite(n) ? n : 0;
}

export function formatNaira(n: number): string {
  return `₦${Math.round(n).toLocaleString("en-US")}`;
}

export function buildQuoteMessage(items: CartItem[]): string {
  const lines = items.map((it) => `• ${it.qty} × ${it.name} — ${it.price}`);
  const subtotal = items.reduce((sum, it) => sum + parsePrice(it.price) * it.qty, 0);
  return [
    "PAINT ORDER REQUEST",
    ...lines,
    "",
    `Subtotal (est.): ${formatNaira(subtotal)}`,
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
            ? { ...it, qty: Math.min(99, it.qty + qty) }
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
            it.productId === productId ? { ...it, qty: Math.min(99, qty) } : it,
          ),
    );
  };

  const remove = (productId: string) => {
    setStore(getSnapshot().filter((it) => it.productId !== productId));
  };

  const clear = () => setStore([]);

  return {
    items,
    count: items.reduce((sum, it) => sum + it.qty, 0),
    subtotal: items.reduce((sum, it) => sum + parsePrice(it.price) * it.qty, 0),
    add,
    setQty,
    remove,
    clear,
  };
}