"use client";

import { useCart } from "@/app/components/useCart";

type Props = {
  productId: string;
  name: string;
  price: string;
};

export default function AddToCartButton({ productId, name, price }: Props) {
  const { items, add, setQty } = useCart();
  const qty = items.find((it) => it.productId === productId)?.qty ?? 0;

  if (qty === 0) {
    return (
      <button
        type="button"
        onClick={() => add({ productId, name, price }, 1)}
        aria-label={`Add ${name} to cart`}
        style={{
          width: 28,
          height: 28,
          borderRadius: 9,
          border: "none",
          background: "rgba(31,122,67,.1)",
          display: "grid",
          placeItems: "center",
          color: "var(--green)",
          fontSize: 16,
          lineHeight: 1,
          cursor: "pointer",
        }}
      >
        +
      </button>
    );
  }

  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: 2,
        border: "1px solid var(--line)",
        borderRadius: 9,
        padding: "1px 3px",
        background: "#fff",
      }}
    >
      <button
        type="button"
        onClick={() => setQty(productId, qty - 1)}
        aria-label={`Remove one ${name} from cart`}
        style={{ width: 24, height: 24, border: "none", background: "transparent", borderRadius: 7, fontSize: 15, lineHeight: 1, cursor: "pointer", color: "var(--green)" }}
      >
        −
      </button>
      <span style={{ minWidth: 20, textAlign: "center", font: "700 13px var(--font-jakarta)", color: "var(--ink)" }}>{qty}</span>
      <button
        type="button"
        onClick={() => setQty(productId, qty + 1)}
        aria-label={`Add one ${name} to cart`}
        style={{ width: 24, height: 24, border: "none", background: "transparent", borderRadius: 7, fontSize: 15, lineHeight: 1, cursor: "pointer", color: "var(--green)" }}
      >
        +
      </button>
    </div>
  );
}