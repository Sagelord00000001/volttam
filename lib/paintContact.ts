/**
 * Paint enquiry contact configuration.
 *
 * The WhatsApp number is configurable at build time. The fallback is the number
 * already used by the site's floating WhatsApp button; the footer and contact
 * page list a different business line (+234 812 694 9927). Confirm which line
 * is monitored for WhatsApp before launch — see docs/paint-projects-launch.md.
 */
import { projectTypeLabel, type PaintQuoteValues } from "@/lib/paintQuote";
import { BULK_DISCOUNT_MIN_BUCKETS, BULK_DISCOUNT_RATE } from "@/lib/pricing";

const configuredWhatsApp = process.env.NEXT_PUBLIC_PAINT_WHATSAPP_NUMBER ?? "";

export const PAINT_WHATSAPP_NUMBER = (
  configuredWhatsApp.replace(/\D/g, "") || "2347032405546"
).replace(/^0+/, "");

export const PAINT_WHATSAPP_DISPLAY = `+${PAINT_WHATSAPP_NUMBER.slice(0, 3)} ${PAINT_WHATSAPP_NUMBER.slice(3, 6)} ${PAINT_WHATSAPP_NUMBER.slice(6, 9)} ${PAINT_WHATSAPP_NUMBER.slice(9)}`;

export const PAINT_WHATSAPP_MESSAGE =
  "Hello Volttam, I'm enquiring about paint for a project. I'd like to discuss suitable products and request a quotation.";

export function paintWhatsAppHref(message = PAINT_WHATSAPP_MESSAGE): string {
  return `https://wa.me/${PAINT_WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}

export function paintQuoteWhatsAppHref(message: string = paintQuoteWhatsAppMessage({
  name: "",
  company: "",
  email: "",
  phone: "",
  projectType: "",
  location: "",
  products: "",
  quantity: "",
  details: "",
})): string {
  return paintWhatsAppHref(message);
}

/**
 * Prefills WhatsApp with the same project selections the visitor just sent
 * through the quotation form. Contact details are deliberately omitted: the
 * team already receives them with the enquiry, so they should not be repeated
 * in a URL.
 */
export function paintQuoteWhatsAppMessage(values: PaintQuoteValues): string {
  const shorten = (value: string, max: number) => {
    const trimmed = value.trim();
    return trimmed.length > max
      ? `${trimmed.slice(0, max).trimEnd()}…`
      : trimmed;
  };

  const products = shorten(values.products, 500);
  const quantity = shorten(values.quantity, 180);
  const details = shorten(values.details, 300);

  const lines: Array<string | null> = [
    "Hello Volttam, I've just submitted a paint quotation request.",
    "",
    `Name: ${values.name}`,
    values.company ? `Company: ${values.company}` : null,
    `Project type: ${projectTypeLabel(values.projectType) || "Not specified"}`,
    `Project location: ${values.location}`,
    products ? `Products / finishes: ${products}` : null,
    quantity ? `Estimated quantity / units: ${quantity}` : null,
    details ? `Additional details: ${details}` : null,
    "",
    `Bulk discount: ${Math.round(BULK_DISCOUNT_RATE * 100)}% on orders of ${BULK_DISCOUNT_MIN_BUCKETS}+ buckets; standard prices apply below that.`,
    "Please use these details to help with my quotation.",
  ];

  return lines.filter((line): line is string => line !== null).join("\n");
}
