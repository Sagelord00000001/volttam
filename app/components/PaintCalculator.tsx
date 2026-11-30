"use client";

import { useState } from "react";
import { BUCKET_LITRES, paintPrice, paintPriceLabel } from "@/lib/pricing";

const PRODUCTS = [
  { id: "screeding", name: "Screeding", coverage: 7 },
  { id: "emulsion", name: "Emulsion", coverage: 10 },
  { id: "matt", name: "Matt", coverage: 10 },
  { id: "satin", name: "Satin", coverage: 10 },
];

export default function PaintCalculator() {
  const [length, setLength] = useState("");
  const [width, setWidth] = useState("");
  const [height, setHeight] = useState("2.7");
  const [coats, setCoats] = useState(2);
  const [product, setProduct] = useState("emulsion");

  const l = parseFloat(length) || 0;
  const w = parseFloat(width) || 0;
  const h = parseFloat(height) || 2.7;
  const wallArea = 2 * (l + w) * h;
  const selectedProduct = PRODUCTS.find((p) => p.id === product)!;
  const litresNeeded = wallArea > 0 ? Math.ceil((wallArea / selectedProduct.coverage) * coats) : 0;
  // Paints are sold in 20-litre buckets, so round the required litres up.
  const bucketsNeeded = Math.ceil(litresNeeded / BUCKET_LITRES);
  const estimatedCost = bucketsNeeded * (paintPrice(product) ?? 0);

  return (
    <div style={{ background: "var(--surface)", borderTop: "1px solid var(--line)", borderBottom: "1px solid var(--line)" }}>
      <div style={{ maxWidth: 1240, margin: "0 auto", padding: "clamp(48px,6vw,80px) clamp(20px,4vw,40px)" }}>
        <div style={{ textAlign: "center", marginBottom: "clamp(28px,4vw,44px)" }}>
          <div style={{ display: "inline-flex", alignItems: "center", gap: 10, marginBottom: 12 }}>
            <span style={{ width: 22, height: 1.5, background: "var(--gold)" }} />
            <span style={{ font: "600 11px var(--font-grotesk)", letterSpacing: ".26em", color: "var(--green)" }}>PAINT CALCULATOR</span>
            <span style={{ width: 22, height: 1.5, background: "var(--gold)" }} />
          </div>
          <h2 style={{ margin: 0, font: "800 clamp(24px,3.4vw,38px)/1.08 var(--font-jakarta)", letterSpacing: "-.02em", color: "var(--ink)" }}>
            How much paint do you need?
          </h2>
          <p style={{ margin: "12px auto 0", font: "500 15px/1.6 var(--font-jakarta)", color: "var(--body)", maxWidth: 420 }}>
            Enter your room dimensions and we&apos;ll estimate the litres required.
          </p>
        </div>

        <div style={{ maxWidth: 640, margin: "0 auto", background: "#fff", border: "1px solid var(--line)", borderRadius: 22, padding: "clamp(24px,4vw,36px)" }}>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 14, marginBottom: 14 }}>
            {[
              { label: "Room Length (m)", val: length, set: setLength, placeholder: "e.g. 5.5" },
              { label: "Room Width (m)", val: width, set: setWidth, placeholder: "e.g. 4.0" },
              { label: "Wall Height (m)", val: height, set: setHeight, placeholder: "2.7" },
            ].map(({ label, val, set, placeholder }) => (
              <div key={label} style={{ flex: "1 1 150px" }}>
                <label style={{ display: "block", font: "600 11px var(--font-grotesk)", letterSpacing: ".1em", color: "var(--ink)", marginBottom: 7 }}>{label.toUpperCase()}</label>
                <input
                  type="number" min="0" step="0.1"
                  value={val} onChange={(e) => set(e.target.value)} placeholder={placeholder}
                  style={{ width: "100%", padding: "12px 14px", borderRadius: 12, border: "1px solid var(--line)", font: "500 15px var(--font-jakarta)", color: "var(--ink)", outline: "none", boxSizing: "border-box" }}
                />
              </div>
            ))}
          </div>

          <div style={{ display: "flex", flexWrap: "wrap", gap: 14, marginBottom: 20 }}>
            <div style={{ flex: "1 1 180px" }}>
              <label htmlFor="paint-finish" style={{ display: "block", font: "600 11px var(--font-grotesk)", letterSpacing: ".1em", color: "var(--ink)", marginBottom: 7 }}>FINISH</label>
              <select
                id="paint-finish"
                value={product} onChange={(e) => setProduct(e.target.value)}
                style={{ width: "100%", padding: "12px 14px", borderRadius: 12, border: "1px solid var(--line)", font: "500 15px var(--font-jakarta)", color: "var(--ink)", outline: "none", background: "#fff" }}
              >
                {PRODUCTS.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
              </select>
            </div>
            <div style={{ flex: "1 1 140px" }}>
              <label style={{ display: "block", font: "600 11px var(--font-grotesk)", letterSpacing: ".1em", color: "var(--ink)", marginBottom: 7 }}>COATS</label>
              <div style={{ display: "flex", gap: 8 }}>
                {[1, 2].map((c) => (
                  <button key={c} onClick={() => setCoats(c)} style={{ flex: 1, padding: "12px 0", borderRadius: 12, border: coats === c ? "none" : "1px solid var(--line)", background: coats === c ? "var(--green-deep)" : "#fff", color: coats === c ? "#fff" : "var(--ink)", font: "700 14px var(--font-jakarta)", cursor: "pointer" }}>
                    {c} coat{c > 1 ? "s" : ""}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {litresNeeded > 0 ? (
            <div style={{ background: "var(--surface)", borderRadius: 14, padding: "18px 20px" }}>
              <div style={{ display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: 12 }}>
                <div style={{ textAlign: "center", flex: 1 }}>
                  <div style={{ font: "800 32px var(--font-jakarta)", color: "var(--ink)", lineHeight: 1 }}>{litresNeeded}L</div>
                  <div style={{ font: "600 11px var(--font-grotesk)", letterSpacing: ".1em", color: "var(--muted)", marginTop: 5 }}>LITRES NEEDED</div>
                </div>
                <div style={{ width: 1, background: "var(--line)", alignSelf: "stretch" }} />
                <div style={{ textAlign: "center", flex: 1 }}>
                  <div style={{ font: "800 32px var(--font-jakarta)", color: "var(--gold-text)", lineHeight: 1 }}>₦{estimatedCost.toLocaleString()}</div>
                  <div style={{ font: "600 11px var(--font-grotesk)", letterSpacing: ".1em", color: "var(--muted)", marginTop: 5 }}>ESTIMATED COST</div>
                </div>
                <div style={{ width: 1, background: "var(--line)", alignSelf: "stretch" }} />
                <div style={{ textAlign: "center", flex: 1 }}>
                  <div style={{ font: "800 32px var(--font-jakarta)", color: "var(--ink)", lineHeight: 1 }}>{wallArea.toFixed(0)}m²</div>
                  <div style={{ font: "600 11px var(--font-grotesk)", letterSpacing: ".1em", color: "var(--muted)", marginTop: 5 }}>WALL AREA</div>
                </div>
              </div>
              <p style={{ margin: "14px 0 0", font: "500 11px/1.5 var(--font-jakarta)", color: "var(--muted)", textAlign: "center" }}>
                Based on {selectedProduct.coverage}m² per litre for {selectedProduct.name}, {coats} coat{coats > 1 ? "s" : ""}. Priced at {paintPriceLabel(product)} per {BUCKET_LITRES}-litre bucket ({bucketsNeeded} bucket{bucketsNeeded === 1 ? "" : "s"}, rounded up). Excludes doors and windows.
              </p>
            </div>
          ) : (
            <div style={{ background: "var(--surface)", borderRadius: 14, padding: "18px 20px", textAlign: "center", color: "var(--muted)", font: "500 14px var(--font-jakarta)" }}>
              Enter your room dimensions above to see your estimate.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
