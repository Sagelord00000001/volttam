"use client";

import { useState } from "react";
import { propertiesFaqs, paintFaqs, type FaqItem } from "./faq-data";

function ChevronIcon({ open }: { open: boolean }) {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      style={{
        flexShrink: 0,
        transition: "transform .25s ease",
        transform: open ? "rotate(180deg)" : "rotate(0deg)",
        color: open ? "var(--gold-text)" : "var(--muted)",
      }}
    >
      <polyline points="6 9 12 15 18 9" />
    </svg>
  );
}

function AccordionItem({
  item,
  isOpen,
  onToggle,
}: {
  item: FaqItem;
  isOpen: boolean;
  onToggle: () => void;
}) {
  return (
    <div
      style={{
        background: "#fff",
        border: `1px solid ${isOpen ? "var(--gold)" : "var(--line)"}`,
        borderLeft: isOpen ? "3px solid var(--gold)" : "1px solid var(--line)",
        borderRadius: 16,
        overflow: "hidden",
        transition: "border-color .2s",
      }}
    >
      <button
        onClick={onToggle}
        style={{
          width: "100%",
          padding: "18px 20px",
          font: "700 16px var(--font-jakarta)",
          color: "var(--ink)",
          cursor: "pointer",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          gap: 12,
          background: "none",
          border: "none",
          textAlign: "left",
        }}
      >
        <span>{item.q}</span>
        <ChevronIcon open={isOpen} />
      </button>
      {isOpen && (
        <div
          style={{
            padding: "0 20px 18px",
            font: "500 14px/1.65 var(--font-jakarta)",
            color: "var(--body)",
          }}
        >
          {item.a}
        </div>
      )}
    </div>
  );
}

function AccordionGroup({
  label,
  items,
  openIndex,
  baseIndex,
  onToggle,
}: {
  label: string;
  items: FaqItem[];
  openIndex: number | null;
  baseIndex: number;
  onToggle: (index: number) => void;
}) {
  return (
    <div style={{ marginBottom: 48 }}>
      <div
        style={{
          font: "700 11px var(--font-grotesk)",
          letterSpacing: ".24em",
          color: "var(--green)",
          marginBottom: 20,
          textTransform: "uppercase",
        }}
      >
        {label}
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        {items.map((item, i) => (
          <AccordionItem
            key={i}
            item={item}
            isOpen={openIndex === baseIndex + i}
            onToggle={() => onToggle(baseIndex + i)}
          />
        ))}
      </div>
    </div>
  );
}

export default function FaqClient() {
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  const handleToggle = (index: number) => {
    setOpenIndex((prev) => (prev === index ? null : index));
  };

  return (
    <main>
        {/* Hero */}
        <section
          style={{
            background: "var(--green-deep)",
            padding: "clamp(72px,10vw,110px) clamp(20px,4vw,40px) clamp(56px,7vw,80px)",
            textAlign: "center",
          }}
        >
          <div style={{ maxWidth: 680, margin: "0 auto" }}>
            <div
              style={{
                font: "700 11px var(--font-grotesk)",
                letterSpacing: ".26em",
                color: "var(--gold-lt)",
                marginBottom: 16,
              }}
            >
              HELP &amp; SUPPORT
            </div>
            <h1
              style={{
                margin: 0,
                font: "800 clamp(32px,5vw,54px)/1.05 var(--font-jakarta)",
                letterSpacing: "-.025em",
                color: "#fff",
              }}
            >
              Frequently asked questions
            </h1>
            <p
              style={{
                margin: "18px 0 0",
                font: "500 16px/1.65 var(--font-jakarta)",
                color: "rgba(255,255,255,.7)",
              }}
            >
              Everything you need to know about buying a Volttam property or ordering our paint products.
            </p>
          </div>
        </section>

        {/* Accordion */}
        <section
          style={{
            background: "var(--surface)",
            padding: "clamp(48px,7vw,80px) clamp(20px,4vw,40px)",
          }}
        >
          <div style={{ maxWidth: 760, margin: "0 auto" }}>
            <AccordionGroup
              label="Properties"
              items={propertiesFaqs}
              openIndex={openIndex}
              baseIndex={0}
              onToggle={handleToggle}
            />
            <AccordionGroup
              label="Paint Products"
              items={paintFaqs}
              openIndex={openIndex}
              baseIndex={propertiesFaqs.length}
              onToggle={handleToggle}
            />
          </div>
        </section>

        {/* CTA */}
        <section
          style={{
            background: "#fff",
            padding: "clamp(48px,6vw,72px) clamp(20px,4vw,40px)",
            textAlign: "center",
            borderTop: "1px solid var(--line)",
          }}
        >
          <div style={{ maxWidth: 520, margin: "0 auto" }}>
            <h2
              style={{
                margin: "0 0 12px",
                font: "800 clamp(22px,3vw,30px)/1.1 var(--font-jakarta)",
                letterSpacing: "-.02em",
                color: "var(--ink)",
              }}
            >
              Still have questions?
            </h2>
            <p
              style={{
                margin: "0 0 28px",
                font: "500 15px/1.6 var(--font-jakarta)",
                color: "var(--body)",
              }}
            >
              Our team is happy to help — whether you&apos;re buying a home or choosing the right finish for your walls.
            </p>
            <a
              href="/contact"
              style={{
                display: "inline-block",
                padding: "14px 32px",
                borderRadius: 12,
                background: "linear-gradient(180deg,var(--gold-lt),var(--gold))",
                color: "#231703",
                font: "700 15px var(--font-jakarta)",
                textDecoration: "none",
              }}
            >
              Contact us
            </a>
          </div>
        </section>
    </main>
  );
}
