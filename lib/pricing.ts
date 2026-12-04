/**
 * Single source of truth for VOLTTAM paint prices and the bulk-order discount.
 *
 * Imported by both client components (catalogue, calculator, cart, quotations)
 * and server-side order handling so the same rules apply everywhere.
 */

/** All paint products are supplied in 20-litre buckets. */
export const BUCKET_LITRES = 20;

export const BULK_DISCOUNT_MIN_BUCKETS = 200;
export const BULK_DISCOUNT_RATE = 0.2;
export const MAX_ORDER_BUCKETS = 999;

export const BULK_OFFER = {
  title: "BULK ORDER OFFER",
  headline: "20% DISCOUNT",
  description:
    "Enjoy a 20% bulk paint discount on qualifying orders of 200 buckets or more.",
  smallOrders: "For smaller orders, standard product prices apply.",
} as const;

export const PAINT_PRODUCTS = [
  {
    productId: "screeding",
    name: "Screeding",
    price: 8500,
    aliases: ["screeding", "screeding paint", "volttam screeding paint"],
  },
  {
    productId: "emulsion",
    name: "Emulsion",
    price: 18000,
    aliases: ["emulsion", "emulsion paint", "volttam emulsion paint"],
  },
  {
    productId: "matt",
    name: "Matt",
    price: 42000,
    aliases: ["matt", "matt paint", "volttam matt paint"],
  },
  {
    productId: "satin",
    name: "Satin",
    price: 65000,
    aliases: ["satin", "satin paint", "volttam satin paint"],
  },
] as const;

export type PricedItem = {
  productId?: string;
  name: string;
  price: string;
  qty: number;
};

export type OrderPricing = {
  bucketCount: number;
  subtotal: number;
  discountRate: number;
  discountAmount: number;
  total: number;
  qualifiesForBulkDiscount: boolean;
};

export function parsePrice(value: string): number {
  const match = value?.match(/[\d.,]+/);
  if (!match) return 0;
  const n = Number(match[0].replace(/,/g, ""));
  return Number.isFinite(n) ? n : 0;
}

export function formatNaira(n: number): string {
  return `₦${Math.round(n).toLocaleString("en-US")}`;
}

/** Official retail price for a catalogue product ID, or null if unknown. */
export function paintPrice(productId: string): number | null {
  return (
    PAINT_PRODUCTS.find(
      (p) => p.productId === String(productId).trim().toLowerCase(),
    )?.price ?? null
  );
}

export function paintPriceLabel(productId: string): string | null {
  const price = paintPrice(productId);
  return price === null ? null : formatNaira(price);
}

/**
 * Resolve a unit price for an order item. Catalogue products always use the
 * official price, even if a stale price string arrives from a saved cart or a
 * client request. Unknown items keep the legacy parsed-price behaviour.
 */
export function unitPriceFor(
  item: Pick<PricedItem, "name" | "price"> & { productId?: string },
): number {
  const byId = item.productId ? paintPrice(item.productId) : null;
  if (byId !== null) return byId;

  const name = String(item.name ?? "")
    .trim()
    .toLowerCase()
    .replace(/\s+/g, " ");
  const canonical = PAINT_PRODUCTS.find((p) =>
    (p.aliases as readonly string[]).includes(name),
  );
  return canonical?.price ?? parsePrice(String(item.price ?? ""));
}

/**
 * Calculate an order's pricing. The 20% discount applies only when the total
 * number of buckets is 200 or more, and is taken off the full-price subtotal.
 */
export function calculateOrder(items: readonly PricedItem[]): OrderPricing {
  const lines = items.map((item) => ({
    qty: Number.isFinite(item.qty) ? Math.max(0, Math.floor(item.qty)) : 0,
    unitPrice: unitPriceFor(item),
  }));
  const bucketCount = lines.reduce((sum, line) => sum + line.qty, 0);
  const subtotal = lines.reduce(
    (sum, line) => sum + line.unitPrice * line.qty,
    0,
  );
  const qualifiesForBulkDiscount = bucketCount >= BULK_DISCOUNT_MIN_BUCKETS;
  const discountRate = qualifiesForBulkDiscount ? BULK_DISCOUNT_RATE : 0;
  const discountAmount = subtotal * discountRate;

  return {
    bucketCount,
    subtotal,
    discountRate,
    discountAmount,
    total: subtotal - discountAmount,
    qualifiesForBulkDiscount,
  };
}
