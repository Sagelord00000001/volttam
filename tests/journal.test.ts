import assert from "node:assert/strict";
import test from "node:test";

import {
  buildDistributionPackage,
  canTransition,
  checkPublishReadiness,
  estimateReadingTime,
  extractToc,
  isAllowedImageUrl,
  isPubliclyVisible,
  isValidSlug,
  safeHref,
  sanitizeJournalBody,
  slugify,
} from "@/lib/journal";

test("editorial workflow only publishes from approved or scheduled", () => {
  assert.equal(canTransition("idea", "draft"), true);
  assert.equal(canTransition("draft", "review"), true);
  assert.equal(canTransition("review", "approved"), true);
  assert.equal(canTransition("approved", "published"), true);
  assert.equal(canTransition("scheduled", "published"), true);
  assert.equal(canTransition("draft", "published"), false);
  assert.equal(canTransition("review", "published"), false);
  assert.equal(canTransition("idea", "published"), false);
  assert.equal(canTransition("published", "published"), false);
});

test("scheduled posts are not public before their time", () => {
  const now = new Date("2026-06-01T12:00:00Z");
  assert.equal(
    isPubliclyVisible({ status: "scheduled", scheduledFor: "2026-06-02T00:00:00Z" }, now),
    false,
  );
  assert.equal(
    isPubliclyVisible({ status: "scheduled", scheduledFor: "2026-06-01T11:00:00Z" }, now),
    false,
  );
  assert.equal(
    isPubliclyVisible({ status: "published", scheduledFor: "2026-06-01T11:00:00Z" }, now),
    true,
  );
  assert.equal(
    isPubliclyVisible({ status: "published", scheduledFor: "2026-06-02T00:00:00Z" }, now),
    false,
  );
  assert.equal(isPubliclyVisible({ status: "draft" }, now), false);
});

test("slugs are lowercase and hyphenated", () => {
  assert.equal(slugify("How To Calculate Paint for a Room!"), "how-to-calculate-paint-for-a-room");
  assert.equal(isValidSlug("how-to-calculate-paint-for-a-room"), true);
  assert.equal(isValidSlug("How-To-Calculate"), false);
  assert.equal(isValidSlug("double--hyphen"), false);
  assert.equal(isValidSlug("trailing-"), false);
});

test("link and image allowlists reject scripts and hotlinks", () => {
  assert.equal(safeHref("/journal/how-to-calculate-paint-for-a-room"), "/journal/how-to-calculate-paint-for-a-room");
  assert.equal(safeHref("https://www.volttam.com/paint"), "https://www.volttam.com/paint");
  assert.equal(safeHref("mailto:hello@volttam.com"), "mailto:hello@volttam.com");
  assert.equal(safeHref("javascript:alert(1)"), null);
  assert.equal(safeHref("data:text/html,<script>alert(1)</script>"), null);
  assert.equal(safeHref("//evil.example.com"), null);
  assert.equal(isAllowedImageUrl("/assets/building-hero.jpg"), true);
  assert.equal(isAllowedImageUrl("https://abc.public.blob.vercel-storage.com/journal/hero.jpg"), true);
  assert.equal(isAllowedImageUrl("https://evil.example.com/hero.jpg"), false);
  assert.equal(isAllowedImageUrl("http://abc.public.blob.vercel-storage.com/hero.jpg"), false);
});

test("body sanitizer keeps known blocks and drops raw HTML payloads", () => {
  const blocks = sanitizeJournalBody([
    { type: "heading", level: 3, text: "Checklist" },
    { type: "paragraph", text: "Use the calculator before ordering." },
    { type: "cta", label: "Ask Volttam", href: "javascript:alert(1)" },
    { type: "image", src: "https://evil.example.com/tracker.png", alt: "tracker" },
    { type: "html", html: "<script>alert(1)</script>" },
    null,
  ]);

  assert.deepEqual(blocks.map((block) => block.type), ["heading", "paragraph"]);
  assert.equal(blocks[0].type === "heading" ? blocks[0].level : 0, 3);
  assert.equal(blocks[1].type === "paragraph" ? blocks[1].text : "", "Use the calculator before ordering.");
  assert.doesNotMatch(JSON.stringify(blocks), /<script|javascript:|evil\.example\.com/);
});

test("reading time and table of contents come from the same block list", () => {
  const words = Array.from({ length: 440 }, () => "word").join(" ");
  const blocks = sanitizeJournalBody([
    { type: "heading", level: 2, text: "Why measure first" },
    { type: "paragraph", text: words },
    { type: "heading", level: 3, text: "Common mistakes" },
    { type: "paragraph", text: "Short note." },
  ]);

  assert.equal(estimateReadingTime(blocks), 3);
  assert.deepEqual(extractToc(blocks), [
    { id: "why-measure-first", text: "Why measure first", level: 2 },
    { id: "common-mistakes", text: "Common mistakes", level: 3 },
  ]);
});

const publishBase = {
  title: "How to calculate paint for a room",
  slug: "how-to-calculate-paint-for-a-room",
  excerpt: "A practical guide to estimating paint for a room.",
  featuredImage: "/assets/building-hero.jpg",
  featuredImageAlt: "Painted interior",
  seoTitle: "How to calculate paint for a room | Volttam",
  seoDescription: "Estimate paint quantities with confidence.",
  authorSlug: "chukwuebuka-sage",
  categorySlug: "paint-guides",
  primaryCta: { label: "Calculate paint", href: "/paint-projects" },
};

test("guardrails block placeholders and unsafe CTAs but allow a real article", () => {
  const body = sanitizeJournalBody([
    { type: "heading", level: 2, text: "Measure the room" },
    { type: "paragraph", text: "Measure each wall, subtract openings and use the Volttam calculator." },
    { type: "paragraph", text: "Add a sensible allowance for touch-ups and confirm the finish before ordering. Record the measurements room by room so the estimate stays auditable when several rooms are painted at once." },
    { type: "list", ordered: false, items: ["Measure width", "Measure height", "Check the product"] },
  ]);

  const ready = checkPublishReadiness({ ...publishBase, body });
  assert.equal(ready.ready, true);
  assert.deepEqual(ready.errors, []);

  const placeholder = checkPublishReadiness({
    ...publishBase,
    body: [{ type: "paragraph", text: "Lorem ipsum dolor sit amet, placeholder content for now." }],
  });
  assert.equal(placeholder.ready, false);
  assert.ok(placeholder.errors.some((error) => error.includes("Placeholder")));

  const unsafe = checkPublishReadiness({
    ...publishBase,
    body,
    primaryCta: { label: "Open", href: "javascript:alert(1)" },
  });
  assert.equal(unsafe.ready, false);
  assert.ok(unsafe.errors.some((error) => error.includes("CTA link")));
});

test("distribution package uses the canonical host and never implies a discount", () => {
  const pkg = buildDistributionPackage({
    title: "Bulk paint orders: what to know",
    excerpt: "Plan a 200+ bucket order with Volttam.",
    url: "https://www.volttam.com/journal/bulk-paint-orders-200-buckets",
    focusKeyword: "bulk paint orders",
  });

  assert.match(pkg.facebook, /https:\/\/www\.volttam\.com\/journal\/bulk-paint-orders-200-buckets/);
  assert.match(pkg.linkedin, /bulk paint orders/i);
  assert.equal(pkg.reelConcepts.length, 3);
  assert.doesNotMatch(JSON.stringify(pkg), /20%\s*off|discount/i);
});
