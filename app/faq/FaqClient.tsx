"use client";

import { useState } from "react";
import Header from "@/app/components/Header";
import Footer from "@/app/components/Footer";

type FaqItem = {
  q: string;
  a: string;
};

const propertiesFaqs: FaqItem[] = [
  {
    q: "What documents do I need to purchase a property?",
    a: "You will need a valid government-issued ID (NIN, International Passport or Driver's Licence), proof of funds or a bank statement, and a completed expression of interest form. For mortgage-backed purchases, additional lender documentation will apply. Our team will guide you through the full process.",
  },
  {
    q: "Do you offer a payment plan?",
    a: "Yes. Volttam offers flexible developer payment plans: typically 30–40% initial deposit with the balance spread over 12 to 24 months. Specific plan terms vary by property — contact our sales team for a personalised payment schedule.",
  },
  {
    q: "Can I inspect the property before committing?",
    a: "Absolutely. We encourage all prospective buyers to visit in person. Use the 'Book a Viewing' button on any property page to schedule a guided tour at your convenience.",
  },
  {
    q: "Are the properties freehold or leasehold?",
    a: "All Volttam properties are sold with a Deed of Assignment and a Governor's Consent, giving you the strongest form of title available in Lagos State.",
  },
  {
    q: "What is included in the purchase price?",
    a: "The purchase price includes the property, all Volttam paint finishes, fitted kitchen, built-in wardrobes, and generator connection. Legal fees and stamp duty are charged separately.",
  },
];

const paintFaqs: FaqItem[] = [
  {
    q: "How much paint do I need?",
    a: "A general rule: 1 litre of Volttam emulsion or satin covers approximately 10m² per coat on a smooth wall. Measure your total wall area (perimeter × height, minus doors and windows) and divide by 10. For screeding, coverage is closer to 6–8m² per litre. Our paint calculator on the Paint page can help.",
  },
  {
    q: "What is the difference between emulsion, matt and satin finishes?",
    a: "Emulsion is a water-based interior paint ideal for bedrooms and living rooms. Matt gives a flat, non-reflective finish that hides imperfections and has acoustic benefits — ideal for premium interiors. Satin has a subtle sheen that is easy to clean, making it perfect for kitchens, bathrooms and high-traffic areas.",
  },
  {
    q: "Do you deliver paint outside Lagos?",
    a: "Yes. We ship to major cities across Nigeria including Abuja, Port Harcourt and Ibadan. Delivery timelines and costs vary by location — contact us for a quote.",
  },
  {
    q: "Can I order a custom colour?",
    a: "Our current range covers our four signature finishes. Custom tinting is available for bulk orders of 20 litres or more — reach out to our team to discuss your requirements.",
  },
  {
    q: "Can I order paint samples before buying?",
    a: "Yes. We offer 250ml sample pots of all our finishes. Contact us or use the 'Order Sample' button on the Paint page.",
  },
];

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
        color: open ? "var(--gold)" : "var(--muted)",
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
    <>
      <Header />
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
      <Footer />
    </>
  );
}
