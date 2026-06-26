"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import Link from "next/link";

export default function Header() {
  const headerRef = useRef<HTMLElement>(null);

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
        <Link href="#top" style={{ display: "inline-flex", alignItems: "center" }}>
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
              width={68}
              height={17}
              style={{ height: 17, width: "auto", display: "block" }}
            />
          </span>
        </Link>

        <nav
          style={{
            display: "flex",
            alignItems: "center",
            gap: "clamp(16px,2.4vw,32px)",
            flex: 1,
            justifyContent: "center",
            minWidth: 0,
            overflow: "hidden",
          }}
        >
          {[
            { href: "#properties", label: "Properties" },
            { href: "#paint", label: "Paint" },
            { href: "#why", label: "Why Volttam" },
            { href: "#contact", label: "Contact" },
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

        <div style={{ display: "flex", alignItems: "center", gap: 10, flexShrink: 0 }}>
          <Link
            href="#contact"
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
            Book a Viewing
          </Link>
        </div>
      </div>
    </header>
  );
}
