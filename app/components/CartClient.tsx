"use client";

import Link from "next/link";
import TrackedWhatsAppLink from "@/app/components/TrackedWhatsAppLink";
import {
  buildQuoteMessage,
  formatNaira,
  useCart,
} from "@/app/components/useCart";
import {
  BUCKET_LITRES,
  BULK_DISCOUNT_MIN_BUCKETS,
  BULK_DISCOUNT_RATE,
  unitPriceFor,
} from "@/lib/pricing";

export default function CartClient() {
  const { items, count, pricing, setQty, remove, clear } = useCart();

  if (items.length === 0) {
    return (
      <div style={{ maxWidth: 1240, margin: "0 auto", padding: "clamp(48px,6vw,80px) clamp(20px,4vw,40px)" }}>
        <div style={{ maxWidth: 520, margin: "0 auto", textAlign: "center", background: "#fff", border: "1px solid var(--line)", borderRadius: 22, padding: "clamp(36px,5vw,56px) 24px" }}>
          <div style={{ width: 64, height: 64, borderRadius: 18, background: "rgba(31,122,67,.1)", display: "grid", placeItems: "center", margin: "0 auto 20px", fontSize: 28 }}>🛒</div>
          <h2 style={{ margin: 0, font: "700 24px var(--font-jakarta)", color: "var(--ink)" }}>Your cart is empty</h2>
          <p style={{ margin: "12px 0 24px", font: "500 15px/1.6 var(--font-jakarta)", color: "var(--body)" }}>
            Browse the finishes and add the quantities you need — then request a quote in one go.
          </p>
          <Link href="/paint" style={{ display: "inline-flex", alignItems: "center", padding: "14px 26px", borderRadius: 14, background: "linear-gradient(180deg,var(--gold-lt),var(--gold))", color: "#231703", font: "700 15px var(--font-jakarta)", boxShadow: "0 12px 26px -10px rgba(196,146,43,.5)" }}>
            Shop all finishes →
          </Link>
        </div>
      </div>
    );
  }

  const quoteParams = new URLSearchParams();
  quoteParams.set("products", items.map((item) => item.name).join(", "));
  quoteParams.set(
    "quantity",
    items.map((item) => `${item.qty} × ${item.name}`).join("; "),
  );
  const quoteHref = `/paint-projects?${quoteParams.toString()}#quote`;
  const cartWhatsAppMessage = buildQuoteMessage(items);

  return (
    <div style={{ maxWidth: 1240, margin: "0 auto", padding: "clamp(48px,6vw,80px) clamp(20px,4vw,40px)" }}>
      <h1 style={{ margin: 0, font: "800 clamp(30px,4vw,44px)/1.05 var(--font-jakarta)", letterSpacing: "-.02em", color: "var(--ink)" }}>
        Your cart
      </h1>
      <p style={{ margin: "10px 0 28px", font: "500 15px/1.6 var(--font-jakarta)", color: "var(--body)" }}>
        {count} item{count === 1 ? "" : "s"} ready for a quote.
      </p>

      <div style={{ display: "flex", flexWrap: "wrap", gap: "clamp(24px,3vw,40px)", alignItems: "flex-start" }}>
        <div style={{ flex: "1 1 440px", minWidth: 240, display: "flex", flexDirection: "column", gap: 14 }}>
          {items.map((item) => (
            <div key={item.productId} style={{ display: "flex", flexWrap: "wrap", gap: 12, background: "#fff", border: "1px solid var(--line)", borderRadius: 16, padding: 16, alignItems: "center", boxShadow: "0 14px 30px -26px rgba(14,58,36,.3)" }}>
              <div style={{ display: "flex", gap: 16, alignItems: "center", flex: "1 1 200px", minWidth: 0 }}>
                <div style={{ width: 42, height: 42, borderRadius: 10, background: "rgba(31,122,67,.08)", display: "grid", placeItems: "center", flexShrink: 0 }}>
                  <span style={{ font: "800 13px var(--font-grotesk)", color: "var(--green)" }}>🛢</span>
                </div>
                <div style={{ minWidth: 0 }}>
                  <div style={{ font: "700 15px var(--font-jakarta)", color: "var(--ink)" }}>{item.name}</div>
                  <div style={{ font: "500 12px var(--font-grotesk)", color: "var(--muted)", marginTop: 2 }}>{formatNaira(unitPriceFor(item))} per {BUCKET_LITRES}L bucket</div>
                </div>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 14, marginLeft: "auto" }}>
                <div style={{ display: "flex", alignItems: "center", gap: 2, border: "1px solid var(--line)", borderRadius: 10, padding: "2px 4px" }}>
                  <button type="button" onClick={() => setQty(item.productId, item.qty - 1)} aria-label={`Decrease quantity of ${item.name}`} style={{ width: 26, height: 26, border: "none", background: "transparent", borderRadius: 7, fontSize: 15, cursor: "pointer", color: "var(--ink)" }}>−</button>
                  <span style={{ font: "700 14px var(--font-jakarta)", minWidth: 28, textAlign: "center", color: "var(--ink)" }}>{item.qty}</span>
                  <button type="button" onClick={() => setQty(item.productId, item.qty + 1)} aria-label={`Increase quantity of ${item.name}`} style={{ width: 26, height: 26, border: "none", background: "transparent", borderRadius: 7, fontSize: 15, cursor: "pointer", color: "var(--ink)" }}>+</button>
                </div>
                <div style={{ font: "800 15px var(--font-jakarta)", color: "var(--gold-text)", minWidth: 70, textAlign: "right" }}>{formatNaira(unitPriceFor(item) * item.qty)}</div>
                <button type="button" onClick={() => remove(item.productId)} aria-label={`Remove ${item.name} from cart`} style={{ border: "none", background: "transparent", color: "var(--muted)", fontSize: 18, cursor: "pointer", padding: 4, lineHeight: 1 }}>×</button>
              </div>
            </div>
          ))}
          <button type="button" onClick={clear} style={{ alignSelf: "flex-start", border: "none", background: "none", color: "var(--muted)", font: "600 13px var(--font-jakarta)", cursor: "pointer", padding: 4 }}>
            Clear cart
          </button>
        </div>

        <div style={{ flex: "1 1 300px", minWidth: 240, background: "#fff", border: "1px solid var(--line)", borderRadius: 18, padding: "24px 22px", boxShadow: "0 14px 30px -26px rgba(14,58,36,.3)" }}>
          <div style={{ font: "700 13px var(--font-grotesk)", letterSpacing: ".1em", color: "var(--muted)", marginBottom: 14 }}>QUOTE SUMMARY</div>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginTop: 4 }}>
            <span style={{ font: "500 14px var(--font-jakarta)", color: "var(--body)" }}>Buckets ({BUCKET_LITRES}L each)</span>
            <span style={{ font: "700 15px var(--font-jakarta)", color: "var(--ink)" }}>{count}</span>
          </div>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginTop: 6 }}>
            <span style={{ font: "500 14px var(--font-jakarta)", color: "var(--body)" }}>Subtotal (est.)</span>
            <span style={{ font: "800 20px var(--font-jakarta)", color: "var(--ink)" }}>{formatNaira(pricing.subtotal)}</span>
          </div>
          {pricing.qualifiesForBulkDiscount && (
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: 8, marginTop: 6 }}>
              <span style={{ font: "600 13px var(--font-jakarta)", color: "var(--green)" }}>
                Bulk discount ({Math.round(BULK_DISCOUNT_RATE * 100)}%, {BULK_DISCOUNT_MIN_BUCKETS}+ buckets)
              </span>
              <span style={{ font: "800 15px var(--font-jakarta)", color: "var(--green)", whiteSpace: "nowrap" }}>
                −{formatNaira(pricing.discountAmount)}
              </span>
            </div>
          )}
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginTop: 10, paddingTop: 10, borderTop: "1px solid var(--line)" }}>
            <span style={{ font: "700 15px var(--font-jakarta)", color: "var(--ink)" }}>Total payable</span>
            <span style={{ font: "800 22px var(--font-jakarta)", color: "var(--gold-text)" }}>{formatNaira(pricing.total)}</span>
          </div>
          <p style={{ margin: "14px 0 20px", font: "500 12.5px/1.55 var(--font-jakarta)", color: "var(--muted)" }}>
            {pricing.qualifiesForBulkDiscount
              ? `Qualifying bulk order: ${Math.round(BULK_DISCOUNT_RATE * 100)}% discount applied to the full-price subtotal.`
              : `Standard prices apply. Add ${Math.max(0, BULK_DISCOUNT_MIN_BUCKETS - count)} more bucket${BULK_DISCOUNT_MIN_BUCKETS - count === 1 ? "" : "s"} to qualify for ${Math.round(BULK_DISCOUNT_RATE * 100)}% off.`}{" "}
            Final quote is confirmed by our team before you order.
          </p>
          <Link
            href={quoteHref}
            style={{ display: "flex", alignItems: "center", justifyContent: "center", padding: "15px 20px", borderRadius: 14, background: "linear-gradient(180deg,var(--gold-lt),var(--gold))", color: "#231703", font: "700 15px var(--font-jakarta)", boxShadow: "0 12px 26px -10px rgba(196,146,43,.5)" }}
          >
            Request a quote for these items →
          </Link>
          <TrackedWhatsAppLink
            location="cart"
            message={cartWhatsAppMessage}
            style={{ display: "flex", alignItems: "center", justifyContent: "center", marginTop: 10, padding: "13px 20px", borderRadius: 14, border: "1px solid rgba(37,211,102,.35)", color: "var(--green-deep)", font: "700 14px var(--font-jakarta)", background: "rgba(37,211,102,.06)" }}
          >
            Send cart on WhatsApp
          </TrackedWhatsAppLink>
          <Link href="/paint" style={{ display: "flex", alignItems: "center", justifyContent: "center", marginTop: 10, padding: "13px 20px", borderRadius: 14, border: "1px solid var(--line)", color: "var(--ink)", font: "700 14px var(--font-jakarta)" }}>
            Continue shopping
          </Link>
        </div>
      </div>
    </div>
  );
}