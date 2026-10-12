# AI Search Readiness (GEO) — volttam.com

## Findings

### GEO-01 (High) — No `llms.txt`
`https://www.volttam.com/llms.txt` → 404 (agentic check `llms-txt: info`). AI answer engines have no
curated map of your canonical content. Add an `llms.txt` (and optionally `llms-full.txt`) listing the
homepage, `/properties`, each development, `/paint`, `/about`, `/faq` with one-line descriptions.

### GEO-02 (Medium) — No Content-Signal preference declared
`robots.txt` has one `User-Agent: *` group and no `Content-Signal` line
(`search=yes, ai-input=yes, ai-train=...`). State an explicit AI-usage preference if you want control
over training vs. grounding.

### GEO-03 (Medium) — No AI-specific crawler policy
`agentsic_check` `robots-ai-groups: info` — GPTBot, ClaudeBot, PerplexityBot, Google-Extended, etc. all
fall through to `*`. Add named groups only if your policy differs by purpose.

### GEO-04 (Medium) — Limited citability surface
No factual, self-contained passages (no data points, no "at a glance" summaries, no definitions) that
answer-engines prefer to quote. Add short, extractable summaries per development and a paint spec table.

### GEO-05 (Medium) — No Markdown delivery / WebMCP
No alternate Markdown representation and no WebMCP tools. Optional advanced readiness.

### GEO-06 (Medium) — Weak entity/authority signals for AI grounding
Only `Organization` JSON-LD; no author, no named principals, no reviews/ratings, no third-party
citations. AI models need corroborating entity signals (consistent NAP, press, listings, GBP).

## What works
- **Server-rendered** primary content (495 words without JS) — agentic P0 pass.
- `robots.txt` reachable; standard crawl policy allows AI fetchers.
- Clean semantic HTML with a single topical H1 (once OP-01 is fixed).
- Existing `Organization` schema with telephone, address and `sameAs` gives a baseline entity.
