import { db } from "@/db";
import { properties, paintProducts } from "@/db/schema";
import { eq } from "drizzle-orm";
import { absoluteUrl } from "@/lib/site";

export const revalidate = 3600;

/**
 * llms.txt — a concise, machine-readable map of the site for LLM/AI answer
 * engines (see https://llmstxt.org).
 */
export async function GET() {
  let propertyLines: string[] = [];
  let paintLines: string[] = [];

  try {
    const props = await db
      .select({ slug: properties.slug, name: properties.name, location: properties.location, description: properties.description })
      .from(properties)
      .where(eq(properties.published, true));
    propertyLines = props.map(
      (p) => `- [${p.name}, ${p.location}](${absoluteUrl(`/properties/${p.slug}`)}): ${p.description}`,
    );

    const paints = await db
      .select({ name: paintProducts.name, longDesc: paintProducts.longDesc })
      .from(paintProducts)
      .where(eq(paintProducts.published, true));
    paintLines = paints.map((p) => `- [${p.name}](${absoluteUrl("/paint")}): ${p.longDesc}`);
  } catch {
    // DB unavailable — fall back to core links only.
  }

  const body = [
    "# Volttam",
    "",
    "> Volttam is a Lagos, Nigeria based real estate developer and premium paint manufacturer. We build landmark residential properties across Lekki, Ikoyi and Victoria Island, and manufacture professional-grade paints — screeding, emulsion, matt and satin — used to finish every Volttam residence.",
    "",
    "## Key pages",
    `- [Home](${absoluteUrl("/")}): Premium real estate and paint in Lagos.`,
    `- [Properties for sale](${absoluteUrl("/properties")}): Landmark residential developments across Lagos.`,
    `- [Paint products](${absoluteUrl("/paint")}): Professional-grade finishes for every project.`,
    `- [Paint for projects](${absoluteUrl("/paint-projects")}): Paint guidance and quotation requests for residential, commercial, contractor and development projects.`,
    `- [About](${absoluteUrl("/about")}): Two strengths, one standard.`,
    `- [FAQ](${absoluteUrl("/faq")}): Buying, payment plans, documentation and paint questions.`,
    `- [Contact](${absoluteUrl("/contact")}): Book a viewing or order paint samples.`,
    "",
    ...(propertyLines.length ? ["## Properties", ...propertyLines, ""] : []),
    ...(paintLines.length ? ["## Paint products", ...paintLines, ""] : []),
    "## Contact",
    "- Phone: +234 812 694 9927",
    "- Email: hello@volttam.com",
    "- Address: Beside Lekki Gardens Phase 4, Lekki-Epe Expressway, Ajah, Lagos, Nigeria",
    "",
  ].join("\n");

  return new Response(body, {
    headers: {
      "content-type": "text/plain; charset=utf-8",
      "cache-control": "public, max-age=0, s-maxage=3600",
    },
  });
}
