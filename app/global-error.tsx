"use client";

import { useEffect } from "react";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("[Volttam GlobalError]", error);
  }, [error]);

  return (
    <html lang="en">
      <body style={{ margin: 0, fontFamily: "system-ui, sans-serif", background: "#f7f9f7" }}>
        <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center" }}>
          <div style={{ textAlign: "center", padding: "clamp(60px,8vw,100px) clamp(20px,4vw,40px)", maxWidth: 520 }}>
            <div style={{ width: 64, height: 64, borderRadius: 18, background: "rgba(196,146,43,.12)", display: "grid", placeItems: "center", margin: "0 auto 24px", fontSize: 30 }}>
              ⚠
            </div>
            <h1 style={{ margin: 0, fontSize: "clamp(24px,3.6vw,38px)", fontWeight: 800, color: "#15241c", letterSpacing: "-.02em", lineHeight: 1.1 }}>
              Something went wrong.
            </h1>
            <p style={{ margin: "14px auto 28px", fontSize: 15, lineHeight: 1.65, color: "#586b60", maxWidth: 380 }}>
              An unexpected error occurred. Please try again — if the problem persists, contact us at hello@volttam.com.
            </p>
            <button
              onClick={reset}
              style={{ padding: "14px 26px", borderRadius: 14, border: "none", background: "#0e3a24", color: "#fff", fontSize: 15, fontWeight: 700, cursor: "pointer" }}
            >
              Try again
            </button>
          </div>
        </div>
      </body>
    </html>
  );
}
