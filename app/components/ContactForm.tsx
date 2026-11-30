"use client";

import { useState, FormEvent } from "react";
import Link from "next/link";
import { buildQuoteMessage, formatNaira, useCart } from "@/app/components/useCart";
import {
  BULK_DISCOUNT_MIN_BUCKETS,
  BULK_DISCOUNT_RATE,
} from "@/lib/pricing";

type FormData = {
  name: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
  website: string;
};

type Status = "idle" | "loading" | "success" | "error";

type Props = {
  initialSubject?: string;
  initialProperty?: string;
};

const subjects = [
  "Book a Viewing",
  "Request Brochure",
  "Paint Enquiry",
  "General Enquiry",
  "Media & Press",
];

const inputStyle: React.CSSProperties = {
  width: "100%",
  padding: "13px 15px",
  borderRadius: 12,
  border: "1px solid var(--line)",
  font: "500 15px var(--font-jakarta)",
  color: "var(--ink)",
  background: "#fff",
  outline: "none",
  boxSizing: "border-box",
  transition: "border-color .2s",
};

const labelStyle: React.CSSProperties = {
  display: "block",
  font: "600 12px var(--font-grotesk)",
  letterSpacing: ".1em",
  color: "var(--ink)",
  marginBottom: 7,
};

export default function ContactForm({ initialSubject, initialProperty }: Props) {
  const startingSubject = subjects.includes(initialSubject ?? "")
    ? (initialSubject as string)
    : "Book a Viewing";
  const startingMessage = initialProperty
    ? startingSubject === "Request Brochure"
      ? `I'd like to request the brochure for ${initialProperty}.`
      : `I'd like to book a viewing for ${initialProperty}.`
    : "";
  const [form, setForm] = useState<FormData>({
    name: "",
    email: "",
    phone: "",
    subject: startingSubject,
    message: startingMessage,
    website: "",
  });
  const [status, setStatus] = useState<Status>("idle");
  const [errorMsg, setErrorMsg] = useState("");
  const { items, pricing, clear } = useCart();

  const quoteMessage = items.length > 0 ? buildQuoteMessage(items) : "";
  const messageValue = form.message || quoteMessage;
  const subjectValue =
    form.subject === "Book a Viewing" && items.length > 0
      ? "Paint Enquiry"
      : form.subject;

  const set = (field: keyof FormData) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
    setForm((prev) => ({ ...prev, [field]: e.target.value }));

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!form.name || !form.email || !subjectValue || !messageValue) {
      setErrorMsg("Please fill in all required fields.");
      return;
    }
    setStatus("loading");
    setErrorMsg("");
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          subject: subjectValue,
          message: messageValue,
          property: initialProperty,
          items: items.map(({ productId, name, price, qty }) => ({ productId, name, price, qty })),
          honeypot: form.website,
        }),
      });
      if (!res.ok) throw new Error("Failed");
      clear();
      setStatus("success");
    } catch {
      setStatus("error");
      setErrorMsg("Something went wrong. Please try again or email us directly.");
    }
  };

  if (status === "success") {
    return (
      <div style={{ background: "#fff", border: "1px solid var(--line)", borderRadius: 22, padding: "40px 30px", textAlign: "center" }}>
        <div style={{ width: 60, height: 60, borderRadius: 18, background: "rgba(31,122,67,.1)", display: "grid", placeItems: "center", margin: "0 auto 20px", fontSize: 28 }}>✓</div>
        <h3 style={{ margin: 0, font: "700 22px var(--font-jakarta)", color: "var(--ink)" }}>Message received!</h3>
        <p style={{ margin: "12px 0 0", font: "500 15px/1.6 var(--font-jakarta)", color: "var(--body)" }}>
          Thank you, {form.name}. We&apos;ll be in touch within 24 hours.
        </p>
      </div>
    );
  }

  return (
    <>
      {items.length > 0 && (
        <div style={{ background: "#fff", border: "1px solid var(--line)", borderRadius: 22, padding: "clamp(20px,3vw,26px)", marginBottom: 16 }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 12 }}>
            <span style={{ font: "700 13px var(--font-grotesk)", letterSpacing: ".1em", color: "var(--muted)" }}>YOUR ORDER</span>
            <Link href="/cart" style={{ font: "700 13px var(--font-jakarta)", color: "var(--green)" }}>Edit in cart →</Link>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            {items.map((it) => (
              <div key={it.productId} style={{ display: "flex", justifyContent: "space-between", gap: 12, font: "500 14px var(--font-jakarta)", color: "var(--body)" }}>
                <span style={{ minWidth: 0 }}>{it.qty} × {it.name}</span>
                <span style={{ whiteSpace: "nowrap", color: "var(--muted)" }}>{it.price}</span>
              </div>
            ))}
          </div>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginTop: 10, paddingTop: 12, borderTop: "1px solid var(--line)" }}>
            <span style={{ font: "600 14px var(--font-jakarta)", color: "var(--ink)" }}>Subtotal (est.)</span>
            <span style={{ font: "800 18px var(--font-jakarta)", color: "var(--ink)" }}>{formatNaira(pricing.subtotal)}</span>
          </div>
          {pricing.qualifiesForBulkDiscount && (
            <div style={{ display: "flex", justifyContent: "space-between", gap: 8, marginTop: 8 }}>
              <span style={{ font: "600 13px var(--font-jakarta)", color: "var(--green)" }}>
                Bulk discount ({Math.round(BULK_DISCOUNT_RATE * 100)}%, {BULK_DISCOUNT_MIN_BUCKETS}+ buckets)
              </span>
              <span style={{ font: "700 14px var(--font-jakarta)", color: "var(--green)", whiteSpace: "nowrap" }}>
                −{formatNaira(pricing.discountAmount)}
              </span>
            </div>
          )}
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginTop: 8 }}>
            <span style={{ font: "700 14px var(--font-jakarta)", color: "var(--ink)" }}>Total payable</span>
            <span style={{ font: "800 18px var(--font-jakarta)", color: "var(--gold-text)" }}>{formatNaira(pricing.total)}</span>
          </div>
          {!pricing.qualifiesForBulkDiscount && (
            <p style={{ margin: "8px 0 0", font: "500 12px/1.5 var(--font-jakarta)", color: "var(--muted)" }}>
              Standard prices apply below {BULK_DISCOUNT_MIN_BUCKETS} buckets.
            </p>
          )}
        </div>
      )}
      <form onSubmit={handleSubmit} style={{ background: "#fff", border: "1px solid var(--line)", borderRadius: 22, padding: "clamp(24px,4vw,36px)" }}>
      <h2 style={{ margin: "0 0 24px", font: "700 20px var(--font-jakarta)", color: "var(--ink)" }}>Send us a message</h2>

      <input
        type="text"
        name="website"
        value={form.website}
        onChange={set("website")}
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
        style={{ position: "absolute", left: "-9999px", width: 1, height: 1, opacity: 0, pointerEvents: "none" }}
      />

      <div style={{ display: "flex", flexWrap: "wrap", gap: 14 }}>
        <div style={{ flex: "1 1 200px" }}>
          <label style={labelStyle} htmlFor="contact-name">FULL NAME *</label>
          <input id="contact-name" style={inputStyle} type="text" value={form.name} onChange={set("name")} placeholder="Your name" required />
        </div>
        <div style={{ flex: "1 1 200px" }}>
          <label style={labelStyle} htmlFor="contact-email">EMAIL *</label>
          <input id="contact-email" style={inputStyle} type="email" value={form.email} onChange={set("email")} placeholder="your@email.com" required />
        </div>
      </div>

      <div style={{ marginTop: 14 }}>
        <label style={labelStyle} htmlFor="contact-phone">PHONE</label>
        <input id="contact-phone" style={inputStyle} type="tel" value={form.phone} onChange={set("phone")} placeholder="+234 ..." />
      </div>

      <div style={{ marginTop: 14 }}>
        <label style={labelStyle} htmlFor="contact-subject">SUBJECT *</label>
        <select id="contact-subject" style={{ ...inputStyle, appearance: "none" }} value={subjectValue} onChange={set("subject")} required>
          {subjects.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
      </div>

      <div style={{ marginTop: 14 }}>
        <label style={labelStyle} htmlFor="contact-message">MESSAGE *</label>
        <textarea id="contact-message" style={{ ...inputStyle, minHeight: 130, resize: "vertical" }} value={messageValue} onChange={set("message")} placeholder="Tell us what you have in mind..." required />
      </div>

      {errorMsg && (
        <div style={{ marginTop: 12, padding: "12px 16px", borderRadius: 10, background: "rgba(220,50,50,.07)", border: "1px solid rgba(220,50,50,.2)", font: "500 13px var(--font-jakarta)", color: "#c03030" }}>
          {errorMsg}
        </div>
      )}

      <button
        type="submit"
        disabled={status === "loading"}
        style={{ marginTop: 20, width: "100%", padding: "15px 20px", borderRadius: 14, border: "none", background: status === "loading" ? "#b7c2bb" : "linear-gradient(180deg,var(--gold-lt),var(--gold))", color: "#231703", font: "700 15px var(--font-jakarta)", cursor: status === "loading" ? "not-allowed" : "pointer", transition: "opacity .2s" }}
      >
        {status === "loading" ? "Sending…" : "Send Message"}
      </button>
    </form>
    </>
  );
}
