/**
 * Shared paint quotation definitions used by both the client form and the
 * route handler. Keep this module free of server-only imports so the browser
 * can validate with exactly the same rules the API enforces.
 */

export const PAINT_PROJECT_TYPES = [
  { value: "home-construction-renovation", label: "Home construction or renovation" },
  { value: "commercial-building", label: "Commercial building" },
  { value: "property-development", label: "Property development" },
  { value: "contractor-painting-project", label: "Contractor or painting project" },
  { value: "retail-distribution", label: "Retail or distribution enquiry" },
  { value: "other", label: "Other" },
] as const;

export type PaintProjectType = (typeof PAINT_PROJECT_TYPES)[number]["value"];

export type PaintQuoteValues = {
  name: string;
  company: string;
  email: string;
  phone: string;
  projectType: PaintProjectType | "";
  location: string;
  products: string;
  quantity: string;
  details: string;
};

export type PaintQuoteField = keyof PaintQuoteValues;

export type PaintQuoteErrors = Partial<Record<PaintQuoteField, string>>;

export const PAINT_QUOTE_LIMITS = {
  name: 120,
  company: 160,
  email: 254,
  phone: 32,
  location: 200,
  products: 1000,
  quantity: 200,
  details: 5000,
} as const;

export const EMPTY_PAINT_QUOTE: PaintQuoteValues = {
  name: "",
  company: "",
  email: "",
  phone: "",
  projectType: "",
  location: "",
  products: "",
  quantity: "",
  details: "",
};

function stringValue(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

export function projectTypeLabel(value: string): string {
  return PAINT_PROJECT_TYPES.find((type) => type.value === value)?.label ?? "";
}

export function isPaintProjectType(value: unknown): value is PaintProjectType {
  return (
    typeof value === "string" &&
    PAINT_PROJECT_TYPES.some((type) => type.value === value)
  );
}

/**
 * Normalise an untrusted payload and return accessible, field-level errors.
 * The same function runs in the browser (before the request) and on the
 * server (after parsing JSON), so the two never drift apart.
 */
export function validatePaintQuote(input: unknown): {
  values: PaintQuoteValues;
  errors: PaintQuoteErrors;
  valid: boolean;
} {
  const raw = (input && typeof input === "object" ? input : {}) as Record<
    string,
    unknown
  >;

  const values: PaintQuoteValues = {
    name: stringValue(raw.name),
    company: stringValue(raw.company),
    email: stringValue(raw.email),
    phone: stringValue(raw.phone),
    projectType: isPaintProjectType(raw.projectType) ? raw.projectType : "",
    location: stringValue(raw.location),
    products: stringValue(raw.products),
    quantity: stringValue(raw.quantity),
    details: stringValue(raw.details),
  };

  const errors: PaintQuoteErrors = {};

  if (!values.name) {
    errors.name = "Please enter your full name.";
  } else if (values.name.length < 2) {
    errors.name = "Please enter your full name.";
  } else if (values.name.length > PAINT_QUOTE_LIMITS.name) {
    errors.name = `Please keep your name under ${PAINT_QUOTE_LIMITS.name} characters.`;
  }

  if (!values.email) {
    errors.email = "Please enter your email address.";
  } else if (values.email.length > PAINT_QUOTE_LIMITS.email) {
    errors.email = "That email address is too long.";
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email)) {
    errors.email = "Enter a valid email address.";
  }

  if (!values.phone) {
    errors.phone = "Please enter a phone or WhatsApp number.";
  } else if (values.phone.length > PAINT_QUOTE_LIMITS.phone) {
    errors.phone = "That phone number is too long.";
  } else {
    const digits = values.phone.replace(/\D/g, "");
    if (!/^[+()\d\s.-]+$/.test(values.phone) || digits.length < 7 || digits.length > 15) {
      errors.phone = "Enter a valid phone or WhatsApp number.";
    }
  }

  if (!values.projectType) {
    errors.projectType = "Please select a project type.";
  }

  if (!values.location) {
    errors.location = "Please tell us where the project is located.";
  } else if (values.location.length > PAINT_QUOTE_LIMITS.location) {
    errors.location = `Please keep this under ${PAINT_QUOTE_LIMITS.location} characters.`;
  }

  if (values.company.length > PAINT_QUOTE_LIMITS.company) {
    errors.company = `Please keep this under ${PAINT_QUOTE_LIMITS.company} characters.`;
  }
  if (values.products.length > PAINT_QUOTE_LIMITS.products) {
    errors.products = `Please keep this under ${PAINT_QUOTE_LIMITS.products} characters.`;
  }
  if (values.quantity.length > PAINT_QUOTE_LIMITS.quantity) {
    errors.quantity = `Please keep this under ${PAINT_QUOTE_LIMITS.quantity} characters.`;
  }
  if (values.details.length > PAINT_QUOTE_LIMITS.details) {
    errors.details = `Please keep this under ${PAINT_QUOTE_LIMITS.details} characters.`;
  }

  return { values, errors, valid: Object.keys(errors).length === 0 };
}

/** Build the plain-text record saved to the enquiries table and emailed to the team. */
export function buildPaintQuoteMessage(values: PaintQuoteValues): string {
  const lines = [
    "PAINT PROJECT QUOTATION REQUEST",
    "",
    `Name: ${values.name}`,
    `Company: ${values.company || "Not provided"}`,
    `Email: ${values.email}`,
    `Phone / WhatsApp: ${values.phone}`,
    `Project type: ${projectTypeLabel(values.projectType)}`,
    `Project location: ${values.location}`,
    `Products / finishes of interest: ${values.products || "Not specified"}`,
    `Estimated quantity / units: ${values.quantity || "Not specified"}`,
    "",
    "Additional project details:",
    values.details || "None provided",
  ];

  return lines.join("\n");
}

export function paintQuoteSubject(values: PaintQuoteValues): string {
  return `Paint Project Quotation — ${projectTypeLabel(values.projectType)}`.slice(0, 160);
}
