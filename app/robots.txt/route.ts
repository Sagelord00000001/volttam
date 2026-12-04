import { APEX_URL } from "@/lib/site";

export const dynamic = "force-static";

/**
 * Emitted as a plain route (rather than Next's MetadataRoute.Robots) so we can
 * always advertise the single canonical sitemap on the www host — regardless
 * of which host serves this file.
 *
 * AI policy: search and AI answer/input crawlers are allowed (they match `*`),
 * while dedicated AI *training* crawlers are disallowed. This uses only
 * standard robots.txt tokens so the file validates against every crawler and
 * linter (the emerging `Content-Signal:` directive is rejected as an unknown
 * directive by strict parsers such as Lighthouse).
 */
export function GET() {
  const body = [
    "User-Agent: *",
    "Allow: /",
    "Disallow: /api/",
    "Disallow: /admin",
    "Disallow: /admin/",
    "",
    "# AI training crawlers — not permitted",
    "User-Agent: Google-Extended",
    "Disallow: /",
    "",
    "User-Agent: GPTBot",
    "Disallow: /",
    "",
    "User-Agent: CCBot",
    "Disallow: /",
    "",
    "User-Agent: ClaudeBot",
    "Disallow: /",
    "",
    "User-Agent: anthropic-ai",
    "Disallow: /",
    "",
    "User-Agent: Bytespider",
    "Disallow: /",
    "",
    "User-Agent: Applebot-Extended",
    "Disallow: /",
    "",
    "User-Agent: Meta-ExternalAgent",
    "Disallow: /",
    "",
    `Sitemap: ${APEX_URL}/sitemap.xml`,
    "",
  ].join("\n");

  return new Response(body, {
    headers: {
      "content-type": "text/plain; charset=utf-8",
      "cache-control": "public, max-age=0, s-maxage=86400",
    },
  });
}
