"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useCart } from "@/app/components/useCart";
import CartIcon from "@/app/components/CartIcon";

type HeaderProps = {
  /** Optional call-to-action override; defaults preserve the existing site-wide header. */
  ctaHref?: string;
  ctaLabel?: string;
};

export default function Header({
  ctaHref = "/contact",
  ctaLabel = "Book a Viewing",
}: HeaderProps = {}) {
  const headerRef = useRef<HTMLElement>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const { count } = useCart();

  useEffect(() => {
    const onScroll = () => {
      if (!headerRef.current) return;
      headerRef.current.style.boxShadow =
        window.scrollY > 8 ? "0 10px 30px -18px rgba(14,58,36,.35)" : "none";
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <>
      <header
        ref={headerRef}
        style={{
          position: "sticky",
          top: 0,
          zIndex: 60,
          background: "rgba(255,255,255,.82)",
          backdropFilter: "blur(14px)",
          borderBottom: "1px solid var(--line)",
          transition: "box-shadow .35s, background .35s",
        }}
      >
        <div
          style={{
            maxWidth: 1240,
            margin: "0 auto",
            padding: "13px clamp(18px,4vw,40px)",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 18,
          }}
        >
          <Link href="/" style={{ display: "inline-flex", alignItems: "center" }}>
            <span
              style={{
                display: "inline-flex",
                alignItems: "center",
                background: "var(--green-deep)",
                borderRadius: 11,
                padding: "10px 14px",
              }}
            >
              <Image
                src="/assets/logo-mark.png"
                alt="Volttam"
                width={40}
                height={17}
                style={{ display: "block" }}
              />
            </span>
          </Link>

          <nav
            className="nav-desktop"
            style={{
              alignItems: "center",
              gap: "clamp(16px,2.4vw,32px)",
              flex: 1,
              justifyContent: "center",
              minWidth: 0,
              overflow: "hidden",
            }}
          >
            {[
              { href: "/properties", label: "Properties" },
              { href: "/paint", label: "Paint" },
              { href: "/journal", label: "Journal" },
              { href: "/about", label: "Why Volttam" },
              { href: "/contact", label: "Contact" },
            ].map(({ href, label }) => (
              <Link
                key={href}
                href={href}
                style={{
                  font: "600 14px var(--font-jakarta)",
                  color: "var(--ink)",
                  whiteSpace: "nowrap",
                }}
              >
                {label}
              </Link>
            ))}
          </nav>

          <div className="nav-desktop" style={{ alignItems: "center", gap: 10, flexShrink: 0 }}>
            <CartIcon />
            <Link
              href={ctaHref}
              style={{
                display: "inline-flex",
                alignItems: "center",
                padding: "11px 18px",
                borderRadius: 12,
                background: "linear-gradient(180deg,var(--gold-lt),var(--gold))",
                color: "#231703",
                font: "700 13px var(--font-jakarta)",
                boxShadow: "0 8px 20px -8px rgba(196,146,43,.5)",
                whiteSpace: "nowrap",
              }}
            >
              {ctaLabel}
            </Link>
          </div>

          <div className="nav-mobile-btn" style={{ alignItems: "center", gap: 8, flexShrink: 0 }}>
            <CartIcon />
            <button
              onClick={() => setMenuOpen(true)}
              style={{
                width: 40,
                height: 40,
                borderRadius: 10,
                background: "var(--surface)",
                border: "1px solid var(--line)",
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                flexShrink: 0,
              }}
              aria-label="Open menu"
            >
              <svg width="18" height="14" viewBox="0 0 18 14" fill="none" aria-hidden="true">
                <rect y="0" width="18" height="2" rx="1" fill="var(--ink)" />
                <rect y="6" width="18" height="2" rx="1" fill="var(--ink)" />
                <rect y="12" width="18" height="2" rx="1" fill="var(--ink)" />
              </svg>
            </button>
          </div>
        </div>
      </header>

      <div className={`mobile-menu-overlay${menuOpen ? " open" : ""}`}>
        <div
          style={{
            display: "flex",
            justifyContent: "flex-end",
            marginBottom: 24,
          }}
        >
          <button
            onClick={() => setMenuOpen(false)}
            style={{
              width: 40,
              height: 40,
              borderRadius: 10,
              background: "var(--surface)",
              border: "1px solid var(--line)",
              cursor: "pointer",
              fontSize: 20,
              lineHeight: 1,
              color: "var(--ink)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
            aria-label="Close menu"
          >
            ×
          </button>
        </div>

        {[
          { href: "/properties", label: "Properties" },
          { href: "/paint", label: "Paint" },
          { href: "/journal", label: "Journal" },
          { href: "/about", label: "Why Volttam" },
          { href: "/contact", label: "Contact" },
        ].map(({ href, label }) => (
          <Link
            key={href}
            href={href}
            onClick={() => setMenuOpen(false)}
            style={{
              font: "600 18px var(--font-jakarta)",
              color: "var(--ink)",
              padding: "16px 0",
              borderBottom: "1px solid var(--line)",
              display: "block",
            }}
          >
            {label}
          </Link>
        ))}

        <Link
          href="/cart"
          onClick={() => setMenuOpen(false)}
          style={{
            font: "600 18px var(--font-jakarta)",
            color: "var(--ink)",
            padding: "16px 0",
            borderBottom: "1px solid var(--line)",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <span>Cart</span>
          {count > 0 && <span style={{ minWidth: 22, height: 22, padding: "0 7px", borderRadius: 11, background: "var(--gold)", color: "#231703", font: "700 13px var(--font-jakarta)", display: "flex", alignItems: "center", justifyContent: "center", boxSizing: "border-box" }}>{count}</span>}
        </Link>

        <div style={{ marginTop: 24 }}>
          <Link
            href={ctaHref}
            onClick={() => setMenuOpen(false)}
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              padding: "15px 18px",
              borderRadius: 12,
              background: "linear-gradient(180deg,var(--gold-lt),var(--gold))",
              color: "#231703",
              font: "700 15px var(--font-jakarta)",
              boxShadow: "0 8px 20px -8px rgba(196,146,43,.5)",
              width: "100%",
            }}
          >
            {ctaLabel}
          </Link>
        </div>
      </div>
    </>
  );
}
