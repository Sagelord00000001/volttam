# Agentic Browsing Readiness — volttam.com

Source: `claude-seo run agentic_check.py https://www.volttam.com --json`
(`volttam.com-audit/findings/agentic.json`). Facts checked 2026-09-23.

## Summary

| Priority | info | pass | na |
|----------|-----:|-----:|---:|
| P0 | 1 | 2 | 0 |
| P1 | 3 | 2 | 0 |
| P2 | 1 | 0 | 4 |
| P3 | 1 | 0 | 3 |

**No failures** — every check is either a pass, an informational opportunity, or not-applicable.

## Passes
- `server-rendered` (P0) — 495 words present without JavaScript; no JS-shell marker.
- `robots-reachable` (P0) — 200, one group, `/api/` + `/admin/` disallowed.
- `robots-user-agents` (P1) — standard crawler policy allows agents.
- `http-404` (P1) — unknown routes return a proper 404 (verified `/cart`, `/llms.txt` → 404).

## Opportunities (info)
- `robots-ai-groups` (P0) — no named AI-agent groups; all fall through to `*`.
- `content-signal` (P1) — no `Content-Signal` preference line.
- `llms-txt` (P1) — no `/llms.txt`.
- `markdown-delivery` (P1) — no Markdown alternative.
- `webmcp-tools` (P2) / `webmcp-form-annotations` (P3) — no WebMCP tool declarations.

## Not applicable
- `well-known:api-catalog`, `oauth-protected-resource`, `oauth-authorization-server`,
  `agent-card.json`, `ucp`, `ard-catalog` — no agent protocol endpoints exposed (fine for a marketing site).

## Notes for the "AI Search Readiness" score
Agentic HTTP readiness is strong (server-rendered + crawlable + 404s). The gap is **discovery and
declaration** files (`llms.txt`, Content-Signal, Markdown), which also feed GEO. Adding these lifts both
the Agentic fraction and the GEO citability scores.
