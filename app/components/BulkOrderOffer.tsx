import { BULK_OFFER, BULK_DISCOUNT_MIN_BUCKETS } from "@/lib/pricing";

/**
 * Bulk-order promotion using the site's existing surface / gold / green palette.
 * The qualifying minimum is always shown alongside the discount.
 */
export default function BulkOrderOffer({ compact = false }: { compact?: boolean }) {
  return (
    <div
      style={{
        maxWidth: compact ? undefined : 1240,
        margin: compact ? undefined : "0 auto",
        padding: compact
          ? undefined
          : "0 clamp(20px,4vw,40px) clamp(48px,6vw,72px)",
      }}
    >
      <div
        style={{
          border: "1px solid rgba(196,146,43,.45)",
          borderRadius: 18,
          background: "linear-gradient(135deg,rgba(196,146,43,.10),rgba(31,122,67,.06))",
          padding: compact ? "16px 18px" : "clamp(24px,3vw,34px)",
          textAlign: "center",
        }}
      >
        <div
          style={{
            font: "600 11px var(--font-grotesk)",
            letterSpacing: ".26em",
            color: "var(--gold)",
            marginBottom: 8,
          }}
        >
          {BULK_OFFER.title}
        </div>
        <div
          style={{
            font: "800 clamp(22px,3.4vw,34px)/1.1 var(--font-jakarta)",
            letterSpacing: "-.02em",
            color: "var(--ink)",
          }}
        >
          {BULK_OFFER.headline}
        </div>
        <p
          style={{
            margin: "10px auto 0",
            font: "500 15px/1.6 var(--font-jakarta)",
            color: "var(--body)",
            maxWidth: 620,
          }}
        >
          {BULK_OFFER.description}
        </p>
        <p
          style={{
            margin: "6px auto 0",
            font: "500 13px/1.6 var(--font-jakarta)",
            color: "var(--muted)",
            maxWidth: 620,
          }}
        >
          {BULK_OFFER.smallOrders} Minimum {BULK_DISCOUNT_MIN_BUCKETS} buckets.
        </p>
      </div>
    </div>
  );
}
