# Visual / Mobile — volttam.com

Screenshots captured with Playwright (Chromium) at desktop / laptop / tablet / mobile, full-page:
`volttam.com-audit/screenshots/{home,properties,cove,paint}/`.

## Automated visual analysis (home)

```json
{
  "above_fold": { "h1_visible": true, "cta_visible": true, "hero_image": "/frames/f00.jpg" },
  "mobile": { "viewport_meta": true, "horizontal_scroll": false, "touch_targets_ok": true },
  "layout": { "overlapping_elements": [], "text_overflow": [] },
  "fonts": { "base_size": 16, "readable": true }
}
```

## Findings

### V-01 (Medium) — Above-fold CTA contrast
The primary above-fold CTA uses gold on white and fails WCAG AA contrast (see P-06). On mobile the
hero CTA is the most important conversion element — darken the label colour.

### V-02 (Low) — Small label text contrast
10–13 px `--muted`/`--gold` labels (status chips, spec captions, "FEATURED PROPERTY" kickers) fail
contrast at small sizes.

### V-03 (Info) — Hero uses a JPEG frame sequence
`/frames/f00.jpg` is the LCP element; converting the first frame to modern formats improves LCP
(see IM-01).

## What works
- No horizontal scroll on mobile; viewport meta correct.
- Touch targets adequate; no overlapping elements; no text overflow.
- Base font 16 px, readable.
- Clear above-fold hierarchy: H1 visible + CTA visible on every viewport.
- Consistent responsive layouts across desktop/laptop/tablet/mobile (see screenshots).
