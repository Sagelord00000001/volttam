"use client";

import Link from "next/link";
import { useCart } from "@/app/components/useCart";

export default function CartIcon() {
  const { count } = useCart();

  return (
    <Link
      href="/cart"
      aria-label={`Cart, ${count} item${count === 1 ? "" : "s"}`}
      style={{
        position: "relative",
        width: 40,
        height: 40,
        borderRadius: 12,
        border: "1px solid var(--line)",
        background: "#fff",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        flexShrink: 0,
      }}
    >
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path d="M4 7h16l-1.4 11.2a2 2 0 0 1-2 1.8H7.4a2 2 0 0 1-2-1.8L4 7Z" stroke="var(--green-deep)" strokeWidth="1.8" strokeLinejoin="round" />
        <path d="M9 10V6a3 3 0 0 1 6 0v4" stroke="var(--green-deep)" strokeWidth="1.8" strokeLinecap="round" />
      </svg>
      {count > 0 && (
        <span style={{ position: "absolute", top: -5, right: -5, minWidth: 18, height: 18, padding: "0 4px", borderRadius: 9, background: "var(--gold)", color: "#231703", font: "700 11px var(--font-jakarta)", display: "flex", alignItems: "center", justifyContent: "center", boxSizing: "border-box" }}>
          {count}
        </span>
      )}
    </Link>
  );
}