"use client";

import { useState } from "react";

interface Props {
  propertyPrice: string; // e.g. "₦450,000,000"
}

function parsePrice(price: string): number {
  return parseInt(price.replace(/[^0-9]/g, ""), 10) || 0;
}

function formatNaira(amount: number): string {
  return "₦" + amount.toLocaleString("en-NG");
}

export default function MortgageCalculator({ propertyPrice }: Props) {
  const basePrice = parsePrice(propertyPrice);
  const [depositPct, setDepositPct] = useState(30);
  const [months, setMonths] = useState(12);

  if (!basePrice) return null;

  const deposit = Math.round(basePrice * (depositPct / 100));
  const balance = basePrice - deposit;
  const monthly = Math.round(balance / months);

  return (
    <div style={{ marginTop: 22, padding: "20px", background: "var(--surface)", borderRadius: 16, border: "1px solid var(--line)" }}>
      <div style={{ font: "700 12px var(--font-grotesk)", letterSpacing: ".12em", color: "var(--green)", marginBottom: 16 }}>
        PAYMENT PLAN ESTIMATOR
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
        {/* Deposit slider */}
        <div>
          <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
            <label htmlFor="mortgage-deposit" style={{ font: "600 12px var(--font-jakarta)", color: "var(--body)" }}>Initial Deposit</label>
            <span style={{ font: "700 13px var(--font-jakarta)", color: "var(--ink)" }}>{depositPct}%</span>
          </div>
          <input
            id="mortgage-deposit"
            type="range" min={20} max={70} step={5}
            value={depositPct}
            onChange={(e) => setDepositPct(Number(e.target.value))}
            style={{ width: "100%", accentColor: "var(--green)" }}
          />
          <div style={{ display: "flex", justifyContent: "space-between", font: "500 11px var(--font-grotesk)", color: "var(--muted)", marginTop: 3 }}>
            <span>20%</span><span>70%</span>
          </div>
        </div>

        {/* Duration */}
        <div>
          <label style={{ font: "600 12px var(--font-jakarta)", color: "var(--body)", display: "block", marginBottom: 6 }}>Payment Duration</label>
          <div style={{ display: "flex", gap: 8 }}>
            {[6, 12, 18, 24].map((m) => (
              <button
                key={m}
                onClick={() => setMonths(m)}
                style={{
                  flex: 1, padding: "8px 4px", borderRadius: 10,
                  border: months === m ? "none" : "1px solid var(--line)",
                  background: months === m ? "var(--green-deep)" : "#fff",
                  color: months === m ? "#fff" : "var(--ink)",
                  font: "700 12px var(--font-jakarta)", cursor: "pointer",
                }}
              >
                {m}mo
              </button>
            ))}
          </div>
        </div>

        {/* Results */}
        <div style={{ borderTop: "1px solid var(--line)", paddingTop: 14, display: "flex", flexDirection: "column", gap: 8 }}>
          <div style={{ display: "flex", justifyContent: "space-between" }}>
            <span style={{ font: "500 13px var(--font-jakarta)", color: "var(--body)" }}>Deposit ({depositPct}%)</span>
            <span style={{ font: "700 14px var(--font-jakarta)", color: "var(--ink)" }}>{formatNaira(deposit)}</span>
          </div>
          <div style={{ display: "flex", justifyContent: "space-between" }}>
            <span style={{ font: "500 13px var(--font-jakarta)", color: "var(--body)" }}>Balance</span>
            <span style={{ font: "600 14px var(--font-jakarta)", color: "var(--ink)" }}>{formatNaira(balance)}</span>
          </div>
          <div style={{ display: "flex", justifyContent: "space-between", paddingTop: 8, borderTop: "1px solid var(--line)" }}>
            <span style={{ font: "700 13px var(--font-jakarta)", color: "var(--green)" }}>Monthly Instalment</span>
            <span style={{ font: "800 17px var(--font-jakarta)", color: "var(--gold-text)" }}>{formatNaira(monthly)}</span>
          </div>
        </div>
        <p style={{ margin: 0, font: "500 11px/1.5 var(--font-jakarta)", color: "var(--muted)" }}>
          Indicative estimate only. Actual payment terms subject to agreement with Volttam.
        </p>
      </div>
    </div>
  );
}
