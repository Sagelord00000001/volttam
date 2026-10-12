# Images — volttam.com

## Findings

### IM-01 (High) — Next-gen formats not used
Lighthouse "Serve images in next-gen formats" reports **378 KiB** (home mobile) / **522 KiB** (home
desktop) / up to 18 KiB on other pages of potential savings. The hero uses JPEG frames
(`/frames/f00.jpg`); property and paint imagery is likewise raster.
Fix: transcode to AVIF/WebP; Next `<Image>` with `formats: ['image/avif','image/webp']`.

### IM-02 (Medium) — Missing/again responsive sizing
"Properly size images — Est. savings 13–18 KiB". Some `next/image` instances use `fill` with fixed
`aspectRatio` but the underlying source is larger than needed.
Fix: correct `sizes`, generate responsive widths.

### IM-03 (Medium) — Missing dimensions on some images
Homepage: 4 images without explicit `width`/`height`. Property/paint: 1 each. Missing dimensions are a
CLS risk (currently mitigated because images sit inside fixed-aspect containers — CLS is 0 today).

### IM-04 (Low) — One image missing alt text
Homepage has 1 of 7 `<img>` without `alt`. All other pages: 0 missing alt (good).
Fix: add descriptive alt to the remaining homepage image.

## What works
- Alt coverage is otherwise 100% across pages (property images use `altPrefix={property.name}`).
- Lazy loading applied to most below-fold images (6/7 home, 6/6 properties).
- All images served over HTTPS from the app + Vercel Blob.
- No CLS from images (fixed aspect-ratio containers).
