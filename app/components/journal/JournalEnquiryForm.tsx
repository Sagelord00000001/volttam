"use client";

import { useState, type FormEvent } from "react";
import { trackEvent } from "@/lib/analytics";
import { sendJournalEvent } from "@/lib/journalClient";

type Props = {
  articleSlug: string;
  intent?: "paint" | "property" | "general";
  products?: { productId: string; name: string }[];
  properties?: { slug: string; name: string }[];
};

type Status = "idle" | "loading" | "success" | "error";

export default function JournalEnquiryForm({
  articleSlug,
  intent = "general",
  products = [],
  properties = [],
}: Props) {
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    setStatus("loading");
    setError("");

    try {
      const res = await fetch("/api/journal/enquiry", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: data.get("name"),
          email: data.get("email"),
          phone: data.get("phone"),
          enquiryType: data.get("enquiryType"),
          productId: data.get("productId"),
          propertySlug: data.get("propertySlug"),
          message: data.get("message"),
          articleSlug,
          consent: data.get("consent") === "on",
          honeypot: data.get("website"),
        }),
      });
      const body = (await res.json()) as { success?: boolean; error?: string };
      if (!res.ok || !body.success) throw new Error(body.error || "Please try again.");

      trackEvent("journal_enquiry_submit", {
        article_slug: articleSlug,
        enquiry_type: String(data.get("enquiryType") || "general"),
      });
      sendJournalEvent(articleSlug, "journal_cta_click", {
        action: "enquiry_submit",
        enquiryType: String(data.get("enquiryType") || "general"),
      });
      setStatus("success");
      form.reset();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong. Please try again.");
      setStatus("error");
    }
  }

  if (status === "success") {
    return (
      <div className="j-side-card" style={{ textAlign: "center" }}>
        <div style={{ fontSize: 30, marginBottom: 8 }}>✓</div>
        <h3>Enquiry sent</h3>
        <p>Thank you. A Volttam team member will get back to you.</p>
      </div>
    );
  }

  const defaultType = intent === "paint" ? "paint-quote" : intent === "property" ? "viewing" : "general";

  return (
    <form className="j-side-card" onSubmit={submit}>
      <div className="j-eyebrow">TALK TO VOLTTAM</div>
      <h3>Ask about this guide</h3>
      <p>Tell us what you are planning. We will point you to the right product, property or next step.</p>
      <div className="j-form-grid">
        <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" style={{ position: "absolute", left: -9999, opacity: 0 }} />
        <div>
          <label htmlFor={`j-name-${articleSlug}`}>Name</label>
          <input id={`j-name-${articleSlug}`} name="name" required maxLength={120} autoComplete="name" />
        </div>
        <div>
          <label htmlFor={`j-email-${articleSlug}`}>Email</label>
          <input id={`j-email-${articleSlug}`} name="email" type="email" required maxLength={254} autoComplete="email" />
        </div>
        <div>
          <label htmlFor={`j-phone-${articleSlug}`}>Phone (optional)</label>
          <input id={`j-phone-${articleSlug}`} name="phone" maxLength={32} autoComplete="tel" />
        </div>
        <div>
          <label htmlFor={`j-type-${articleSlug}`}>I need help with</label>
          <select id={`j-type-${articleSlug}`} name="enquiryType" defaultValue={defaultType}>
            <option value="paint-quote">Paint quote</option>
            <option value="viewing">Property viewing</option>
            <option value="brochure">Property brochure</option>
            <option value="general">General enquiry</option>
          </select>
        </div>
        {products.length ? (
          <div>
            <label htmlFor={`j-product-${articleSlug}`}>Product (optional)</label>
            <select id={`j-product-${articleSlug}`} name="productId" defaultValue="">
              <option value="">Not sure yet</option>
              {products.map((product) => (
                <option key={product.productId} value={product.productId}>{product.name}</option>
              ))}
            </select>
          </div>
        ) : null}
        {properties.length ? (
          <div>
            <label htmlFor={`j-property-${articleSlug}`}>Property (optional)</label>
            <select id={`j-property-${articleSlug}`} name="propertySlug" defaultValue="">
              <option value="">Not sure yet</option>
              {properties.map((property) => (
                <option key={property.slug} value={property.slug}>{property.name}</option>
              ))}
            </select>
          </div>
        ) : null}
        <div className="j-form-full">
          <label htmlFor={`j-message-${articleSlug}`}>What do you need?</label>
          <textarea id={`j-message-${articleSlug}`} name="message" required maxLength={2000} placeholder="Room or project details, quantity, location, timeline..." />
        </div>
        <label className="j-form-full" style={{ display: "flex", gap: 8, alignItems: "flex-start", fontWeight: 500, fontSize: 12 }}>
          <input type="checkbox" name="consent" required style={{ width: "auto", marginTop: 3 }} />
          <span>I agree to be contacted about this enquiry.</span>
        </label>
      </div>
      <button type="submit" className="j-button" data-variant="primary" disabled={status === "loading"} style={{ width: "100%", marginTop: 14 }}>
        {status === "loading" ? "Sending…" : "Send enquiry"}
      </button>
      {status === "error" ? <p style={{ marginTop: 10, color: "#b42318", fontSize: 13 }}>{error}</p> : null}
    </form>
  );
}
