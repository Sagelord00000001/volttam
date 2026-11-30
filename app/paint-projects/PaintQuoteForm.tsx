"use client";

import { useRef, useState, type ChangeEvent, type FormEvent } from "react";
import Link from "next/link";
import TrackedWhatsAppLink from "@/app/components/TrackedWhatsAppLink";
import { trackEvent } from "@/lib/analytics";
import { paintQuoteWhatsAppMessage } from "@/lib/paintContact";
import { BULK_DISCOUNT_MIN_BUCKETS, BULK_DISCOUNT_RATE } from "@/lib/pricing";
import {
  EMPTY_PAINT_QUOTE,
  PAINT_PROJECT_TYPES,
  PAINT_QUOTE_LIMITS,
  validatePaintQuote,
  type PaintQuoteErrors,
  type PaintQuoteField,
  type PaintQuoteValues,
} from "@/lib/paintQuote";
import styles from "./paint-projects.module.css";

type Status = "idle" | "loading" | "success" | "error";

const FIELD_ORDER: PaintQuoteField[] = [
  "name",
  "company",
  "email",
  "phone",
  "projectType",
  "location",
  "products",
  "quantity",
  "details",
];

const FIELD_IDS: Record<PaintQuoteField, string> = {
  name: "pq-name",
  company: "pq-company",
  email: "pq-email",
  phone: "pq-phone",
  projectType: "pq-project-type",
  location: "pq-location",
  products: "pq-products",
  quantity: "pq-quantity",
  details: "pq-details",
};

type ApiResponse = {
  success?: boolean;
  error?: string;
  fields?: PaintQuoteErrors;
};

type PaintQuoteFormProps = {
  initialProducts?: string;
  initialQuantity?: string;
};

function withoutError(
  previous: PaintQuoteErrors,
  field: PaintQuoteField,
): PaintQuoteErrors {
  const next = { ...previous };
  delete next[field];
  return next;
}

export default function PaintQuoteForm({
  initialProducts = "",
  initialQuantity = "",
}: PaintQuoteFormProps = {}) {
  const [values, setValues] = useState<PaintQuoteValues>(() => ({
    ...EMPTY_PAINT_QUOTE,
    products: initialProducts.slice(0, PAINT_QUOTE_LIMITS.products),
    quantity: initialQuantity.slice(0, PAINT_QUOTE_LIMITS.quantity),
  }));
  const [website, setWebsite] = useState("");
  const [errors, setErrors] = useState<PaintQuoteErrors>({});
  const [serverError, setServerError] = useState("");
  const [status, setStatus] = useState<Status>("idle");
  const [submittedValues, setSubmittedValues] = useState<PaintQuoteValues | null>(
    null,
  );

  const formRef = useRef<HTMLFormElement>(null);
  const submittingRef = useRef(false);
  const startedRef = useRef(false);
  const leadTrackedRef = useRef(false);

  const updateField =
    (field: PaintQuoteField) =>
    (
      event: ChangeEvent<
        HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
      >,
    ) => {
      const value = event.target.value;
      setValues((previous) => ({ ...previous, [field]: value }));
      if (errors[field]) setErrors((previous) => withoutError(previous, field));
      if (serverError) setServerError("");
    };

  const validateField = (field: PaintQuoteField) => {
    const result = validatePaintQuote(values);
    setErrors((previous) => {
      const message = result.errors[field];
      if (!message) return withoutError(previous, field);
      return { ...previous, [field]: message };
    });
  };

  const focusFirstError = (nextErrors: PaintQuoteErrors) => {
    const first = FIELD_ORDER.find((field) => nextErrors[field]);
    if (!first) return;
    requestAnimationFrame(() => {
      formRef.current
        ?.querySelector<HTMLElement>(`[name="${first}"]`)
        ?.focus();
    });
  };

  const handleFormStart = () => {
    if (startedRef.current) return;
    startedRef.current = true;
    trackEvent("form_start", { form_name: "paint_quote" });
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (submittingRef.current || status === "loading") return;

    const result = validatePaintQuote(values);
    if (!result.valid) {
      setErrors(result.errors);
      setServerError("");
      focusFirstError(result.errors);
      return;
    }

    submittingRef.current = true;
    setStatus("loading");
    setErrors({});
    setServerError("");

    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), 20_000);

    try {
      const response = await fetch("/api/paint-quote", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...result.values, website }),
        signal: controller.signal,
      });

      const data = (await response.json().catch(() => ({}))) as ApiResponse;

      if (!response.ok || data.success !== true) {
        if (data.fields) {
          setErrors(data.fields);
          focusFirstError(data.fields);
        }
        setServerError(
          data.error ||
            "We could not submit your request. Please try again, or contact us on WhatsApp.",
        );
        setStatus("error");
        return;
      }

      if (!leadTrackedRef.current) {
        leadTrackedRef.current = true;
        trackEvent("generate_lead", {
          lead_type: "paint_quotation",
          project_type: result.values.projectType,
          form_name: "paint_quote",
        });
      }

      setSubmittedValues(result.values);
      setStatus("success");
    } catch (error) {
      const timedOut = error instanceof DOMException && error.name === "AbortError";
      setServerError(
        timedOut
          ? "The request took too long. Please try again, or contact us on WhatsApp."
          : "We could not reach the server. Check your connection and try again, or contact us on WhatsApp.",
      );
      setStatus("error");
    } finally {
      window.clearTimeout(timeout);
      submittingRef.current = false;
    }
  };

  if (status === "success") {
    const successValues = submittedValues ?? values;
    const firstName = successValues.name.trim().split(/\s+/)[0];
    const successWhatsAppMessage = paintQuoteWhatsAppMessage(successValues);
    return (
      <div className={styles.formSuccess} role="status" aria-live="polite">
        <span className={styles.successIcon} aria-hidden="true">
          ✓
        </span>
        <p className={styles.successKicker}>QUOTATION REQUEST</p>
        <h3>Request received</h3>
        <p>
          Thank you{firstName ? `, ${firstName}` : ""}. Your quotation request has
          been submitted. The Volttam team will review your requirements and get
          back to you.
        </p>
        <p className={styles.successNote}>
          Your project details are already included in the WhatsApp message, so
          you can continue the conversation without repeating yourself.
        </p>
        <div className={styles.successActions}>
          <TrackedWhatsAppLink
            location="quote_success"
            className={styles.primaryButton}
            message={successWhatsAppMessage}
            ariaLabel="Continue this quotation conversation on WhatsApp with your project details"
          >
            Continue on WhatsApp
          </TrackedWhatsAppLink>
          <Link href="/paint" className={styles.secondaryButton}>
            Browse the paint range
          </Link>
        </div>
      </div>
    );
  }

  const errorEntries = FIELD_ORDER.filter((field) => errors[field]);

  return (
    <form
      ref={formRef}
      className={styles.quoteForm}
      onSubmit={handleSubmit}
      onFocusCapture={handleFormStart}
      noValidate
      aria-busy={status === "loading"}
    >
      <div className={styles.formHeader}>
        <p className={styles.formKicker}>QUOTATION REQUEST</p>
        <p className={styles.requiredNote}>
          Fields marked <span aria-hidden="true">*</span> are required.
        </p>
      </div>

      <input
        type="text"
        name="website"
        value={website}
        onChange={(event) => setWebsite(event.target.value)}
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
        className={styles.honeypot}
      />

      {errorEntries.length > 0 && (
        <div className={styles.errorSummary} role="alert">
          <p>Please check the highlighted fields.</p>
          <ul>
            {errorEntries.map((field) => (
              <li key={field}>
                <a href={`#${FIELD_IDS[field]}`}>{errors[field]}</a>
              </li>
            ))}
          </ul>
        </div>
      )}

      {serverError && (
        <div className={styles.serverError} role="alert">
          <p>{serverError}</p>
          <TrackedWhatsAppLink
            location="quote_error"
            className={styles.errorWhatsApp}
            message="Hello Volttam, I'm trying to submit a paint quotation request and need some help."
          >
            Chat with Volttam on WhatsApp →
          </TrackedWhatsAppLink>
        </div>
      )}

      <div className={styles.formGrid}>
        <div className={styles.field}>
          <label htmlFor={FIELD_IDS.name}>
            Full name <span aria-hidden="true">*</span>
          </label>
          <input
            id={FIELD_IDS.name}
            name="name"
            type="text"
            autoComplete="name"
            maxLength={120}
            required
            value={values.name}
            onChange={updateField("name")}
            onBlur={() => validateField("name")}
            placeholder="Your full name"
            aria-invalid={errors.name ? true : undefined}
            aria-describedby={errors.name ? `${FIELD_IDS.name}-error` : undefined}
            className={errors.name ? styles.inputError : undefined}
          />
          {errors.name && (
            <p id={`${FIELD_IDS.name}-error`} className={styles.fieldError}>
              {errors.name}
            </p>
          )}
        </div>

        <div className={styles.field}>
          <label htmlFor={FIELD_IDS.company}>
            Business or company name <span className={styles.optional}>Optional</span>
          </label>
          <input
            id={FIELD_IDS.company}
            name="company"
            type="text"
            autoComplete="organization"
            maxLength={160}
            value={values.company}
            onChange={updateField("company")}
            onBlur={() => validateField("company")}
            placeholder="Company or trading name"
            aria-invalid={errors.company ? true : undefined}
            aria-describedby={errors.company ? `${FIELD_IDS.company}-error` : undefined}
            className={errors.company ? styles.inputError : undefined}
          />
          {errors.company && (
            <p id={`${FIELD_IDS.company}-error`} className={styles.fieldError}>
              {errors.company}
            </p>
          )}
        </div>

        <div className={styles.field}>
          <label htmlFor={FIELD_IDS.email}>
            Email address <span aria-hidden="true">*</span>
          </label>
          <input
            id={FIELD_IDS.email}
            name="email"
            type="email"
            inputMode="email"
            autoComplete="email"
            maxLength={254}
            required
            value={values.email}
            onChange={updateField("email")}
            onBlur={() => validateField("email")}
            placeholder="you@company.com"
            aria-invalid={errors.email ? true : undefined}
            aria-describedby={errors.email ? `${FIELD_IDS.email}-error` : undefined}
            className={errors.email ? styles.inputError : undefined}
          />
          {errors.email && (
            <p id={`${FIELD_IDS.email}-error`} className={styles.fieldError}>
              {errors.email}
            </p>
          )}
        </div>

        <div className={styles.field}>
          <label htmlFor={FIELD_IDS.phone}>
            Phone or WhatsApp number <span aria-hidden="true">*</span>
          </label>
          <input
            id={FIELD_IDS.phone}
            name="phone"
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            maxLength={32}
            required
            value={values.phone}
            onChange={updateField("phone")}
            onBlur={() => validateField("phone")}
            placeholder="+234 800 000 0000"
            aria-invalid={errors.phone ? true : undefined}
            aria-describedby={errors.phone ? `${FIELD_IDS.phone}-error` : undefined}
            className={errors.phone ? styles.inputError : undefined}
          />
          {errors.phone && (
            <p id={`${FIELD_IDS.phone}-error`} className={styles.fieldError}>
              {errors.phone}
            </p>
          )}
        </div>

        <div className={styles.field}>
          <label htmlFor={FIELD_IDS.projectType}>
            Project type <span aria-hidden="true">*</span>
          </label>
          <div className={styles.selectWrap}>
            <select
              id={FIELD_IDS.projectType}
              name="projectType"
              required
              value={values.projectType}
              onChange={updateField("projectType")}
              onBlur={() => validateField("projectType")}
              aria-invalid={errors.projectType ? true : undefined}
              aria-describedby={
                errors.projectType ? `${FIELD_IDS.projectType}-error` : undefined
              }
              className={errors.projectType ? styles.inputError : undefined}
            >
              <option value="">Select a project type</option>
              {PAINT_PROJECT_TYPES.map((type) => (
                <option key={type.value} value={type.value}>
                  {type.label}
                </option>
              ))}
            </select>
            <span className={styles.selectChevron} aria-hidden="true">
              ⌄
            </span>
          </div>
          {errors.projectType && (
            <p id={`${FIELD_IDS.projectType}-error`} className={styles.fieldError}>
              {errors.projectType}
            </p>
          )}
        </div>

        <div className={styles.field}>
          <label htmlFor={FIELD_IDS.location}>
            Project location <span aria-hidden="true">*</span>
          </label>
          <input
            id={FIELD_IDS.location}
            name="location"
            type="text"
            autoComplete="address-level2"
            maxLength={200}
            required
            value={values.location}
            onChange={updateField("location")}
            onBlur={() => validateField("location")}
            placeholder="City, area or site address"
            aria-invalid={errors.location ? true : undefined}
            aria-describedby={errors.location ? `${FIELD_IDS.location}-error` : undefined}
            className={errors.location ? styles.inputError : undefined}
          />
          {errors.location && (
            <p id={`${FIELD_IDS.location}-error`} className={styles.fieldError}>
              {errors.location}
            </p>
          )}
        </div>

        <div className={`${styles.field} ${styles.fieldFull}`}>
          <label htmlFor={FIELD_IDS.products}>
            Paint products or finishes of interest{" "}
            <span className={styles.optional}>Optional</span>
          </label>
          <input
            id={FIELD_IDS.products}
            name="products"
            type="text"
            maxLength={1000}
            value={values.products}
            onChange={updateField("products")}
            onBlur={() => validateField("products")}
            placeholder="e.g. Satin for interior walls, screeding for exterior"
            aria-invalid={errors.products ? true : undefined}
            aria-describedby={errors.products ? `${FIELD_IDS.products}-error` : undefined}
            className={errors.products ? styles.inputError : undefined}
          />
          {errors.products && (
            <p id={`${FIELD_IDS.products}-error`} className={styles.fieldError}>
              {errors.products}
            </p>
          )}
        </div>

        <div className={`${styles.field} ${styles.fieldFull}`}>
          <label htmlFor={FIELD_IDS.quantity}>
            Estimated quantity or number of units{" "}
            <span className={styles.optional}>Optional</span>
          </label>
          <input
            id={FIELD_IDS.quantity}
            name="quantity"
            type="text"
            maxLength={200}
            value={values.quantity}
            onChange={updateField("quantity")}
            onBlur={() => validateField("quantity")}
            placeholder="e.g. 20 litres, 12 rooms, or 4 units"
            aria-invalid={errors.quantity ? true : undefined}
            aria-describedby={errors.quantity ? `${FIELD_IDS.quantity}-error` : undefined}
            className={errors.quantity ? styles.inputError : undefined}
          />
          {errors.quantity && (
            <p id={`${FIELD_IDS.quantity}-error`} className={styles.fieldError}>
              {errors.quantity}
            </p>
          )}
          <p style={{ margin: "6px 0 0", font: "500 12px/1.5 var(--font-jakarta)", color: "var(--muted)" }}>
            Orders of {BULK_DISCOUNT_MIN_BUCKETS} buckets or more receive {Math.round(BULK_DISCOUNT_RATE * 100)}% off the product subtotal; smaller orders use standard prices.
          </p>
        </div>

        <div className={`${styles.field} ${styles.fieldFull}`}>
          <label htmlFor={FIELD_IDS.details}>
            Additional project details <span className={styles.optional}>Optional</span>
          </label>
          <textarea
            id={FIELD_IDS.details}
            name="details"
            rows={4}
            maxLength={5000}
            value={values.details}
            onChange={updateField("details")}
            onBlur={() => validateField("details")}
            placeholder="Tell us about the building, the surfaces, your timeline, or anything else we should know."
            aria-invalid={errors.details ? true : undefined}
            aria-describedby={errors.details ? `${FIELD_IDS.details}-error` : undefined}
            className={errors.details ? styles.inputError : undefined}
          />
          {errors.details && (
            <p id={`${FIELD_IDS.details}-error`} className={styles.fieldError}>
              {errors.details}
            </p>
          )}
        </div>
      </div>

      <button
        type="submit"
        className={styles.submitButton}
        disabled={status === "loading"}
      >
        {status === "loading" ? (
          <>
            <span className={styles.spinner} aria-hidden="true" />
            Sending request…
          </>
        ) : (
          "Request My Quotation"
        )}
      </button>

      <p className={styles.privacyNote}>
        Your details will be used to respond to your enquiry. See our{" "}
        <Link href="/privacy">Privacy Policy</Link> for more information.
      </p>
    </form>
  );
}
