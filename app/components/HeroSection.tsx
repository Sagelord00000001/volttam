"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";

const TOTAL_FRAMES = 40;
const STAGES: [number, string, string][] = [
  [0, "01", "BLUEPRINT"],
  [0.16, "02", "STRUCTURE"],
  [0.4, "03", "PRIMING"],
  [0.58, "04", "PAINTING"],
  [0.82, "—", "READY TO MOVE IN"],
];

function cl(x: number) {
  return Math.max(0, Math.min(1, x));
}
function ss(a: number, b: number, x: number) {
  x = cl((x - a) / (b - a));
  return x * x * (3 - 2 * x);
}
function pad(n: number) {
  return `/frames/f${String(n).padStart(2, "0")}.jpg`;
}

export default function HeroSection() {
  const wrapRef = useRef<HTMLDivElement>(null);
  const imgRef = useRef<HTMLImageElement>(null);
  const zoomRef = useRef<HTMLDivElement>(null);
  const pctRef = useRef<HTMLDivElement>(null);
  const loadfillRef = useRef<HTMLDivElement>(null);
  const loadbarRef = useRef<HTMLDivElement>(null);
  const badgeRef = useRef<HTMLDivElement>(null);
  const badge2Ref = useRef<HTMLDivElement>(null);
  const h1bRef = useRef<HTMLSpanElement>(null);
  const subRef = useRef<HTMLParagraphElement>(null);
  const ctaRef = useRef<HTMLDivElement>(null);
  const statsRef = useRef<HTMLDivElement>(null);
  const cueRef = useRef<HTMLDivElement>(null);
  const knumRef = useRef<HTMLSpanElement>(null);
  const klabRef = useRef<HTMLSpanElement>(null);

  const loaded = useRef<boolean[]>(new Array(TOTAL_FRAMES).fill(false));
  const curIdx = useRef(0);
  const lastP = useRef<number | null>(null);
  const rafId = useRef<number | null>(null);

  const [stageNum, setStageNum] = useState("01");
  const [stageLabel, setStageLabel] = useState("BLUEPRINT");

  useEffect(() => {
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) {
      // Show final frame immediately, make all elements visible
      if (imgRef.current) imgRef.current.src = "/frames/f39.jpg";
      if (h1bRef.current) { h1bRef.current.style.opacity = "1"; h1bRef.current.style.transform = "translateY(0)"; }
      if (subRef.current) { subRef.current.style.opacity = "1"; subRef.current.style.transform = "translateY(0)"; }
      if (ctaRef.current) { ctaRef.current.style.opacity = "1"; ctaRef.current.style.transform = "translateY(0)"; }
      if (statsRef.current) { statsRef.current.style.opacity = "1"; statsRef.current.style.transform = "translateY(0)"; }
      if (badgeRef.current) badgeRef.current.style.opacity = "1";
      if (badge2Ref.current) badge2Ref.current.style.opacity = "1";
      if (pctRef.current) pctRef.current.textContent = "100%";
      if (knumRef.current) knumRef.current.textContent = "—";
      if (klabRef.current) klabRef.current.textContent = "READY TO MOVE IN";
      if (cueRef.current) cueRef.current.style.opacity = "0";
      return; // Skip animation setup
    }

    // Preload frames
    loaded.current[0] = true;
    const bar = loadbarRef.current;
    const fill = loadfillRef.current;
    let done = 1;
    if (bar) bar.style.opacity = "1";

    const loadOne = (i: number) => {
      if (i >= TOTAL_FRAMES) {
        if (bar) bar.style.opacity = "0";
        return;
      }
      const im = new window.Image();
      im.onload = im.onerror = () => {
        loaded.current[i] = true;
        done++;
        if (fill) fill.style.width = Math.round((done / TOTAL_FRAMES) * 100) + "%";
        if (lastP.current != null) showFrame(lastP.current);
        loadOne(i + 1);
      };
      im.src = pad(i);
    };
    loadOne(1);

    const showFrame = (p: number) => {
      const pe = cl((p - 0.05) / 0.86);
      const target = Math.round(pe * (TOTAL_FRAMES - 1));
      let idx = target;
      if (!loaded.current[idx]) {
        let lo = idx, hi = idx;
        while (lo > 0 && !loaded.current[lo]) lo--;
        while (hi < TOTAL_FRAMES - 1 && !loaded.current[hi]) hi++;
        idx =
          loaded.current[hi] && hi - target <= target - lo
            ? hi
            : loaded.current[lo]
            ? lo
            : idx;
      }
      if (idx !== curIdx.current && loaded.current[idx] && imgRef.current) {
        curIdx.current = idx;
        imgRef.current.src = pad(idx);
      }
      return pe;
    };

    const frame = () => {
      if (!wrapRef.current) return;
      const rect = wrapRef.current.getBoundingClientRect();
      const total = wrapRef.current.offsetHeight - window.innerHeight;
      const p = cl(total > 0 ? -rect.top / total : 0);
      lastP.current = p;

      const pe = showFrame(p);

      if (zoomRef.current)
        zoomRef.current.style.transform = `scale(${1.06 - 0.06 * ss(0.18, 0.85, p)})`;
      if (pctRef.current)
        pctRef.current.textContent = Math.round(Math.min(100, pe * 100)) + "%";
      if (badgeRef.current) badgeRef.current.style.opacity = String(ss(0.86, 0.96, p));
      if (badge2Ref.current) badge2Ref.current.style.opacity = String(ss(0.82, 0.94, p));

      const rev = (el: HTMLElement | null, o: number, ty: number) => {
        if (!el) return;
        el.style.opacity = String(o);
        el.style.transform = `translateY(${ty}px)`;
      };
      rev(h1bRef.current, ss(0.18, 0.32, p), (1 - ss(0.18, 0.34, p)) * 16);
      rev(subRef.current, ss(0.3, 0.44, p), (1 - ss(0.3, 0.46, p)) * 14);
      rev(ctaRef.current, ss(0.54, 0.66, p), (1 - ss(0.54, 0.68, p)) * 14);
      rev(statsRef.current, ss(0.62, 0.74, p), (1 - ss(0.62, 0.76, p)) * 14);
      if (cueRef.current) cueRef.current.style.opacity = String(1 - ss(0, 0.06, p));

      let st = STAGES[0];
      for (const s of STAGES) { if (p >= s[0]) st = s; }
      if (knumRef.current) knumRef.current.textContent = st[1];
      if (klabRef.current) klabRef.current.textContent = st[2];
    };

    const onScroll = () => {
      if (rafId.current) return;
      rafId.current = requestAnimationFrame(() => { rafId.current = null; frame(); });
    };

    window.addEventListener("scroll", onScroll, { passive: true, capture: true });
    window.addEventListener("resize", onScroll, { passive: true });
    frame();

    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (rafId.current) cancelAnimationFrame(rafId.current);
    };
  }, []);

  return (
    <section
      id="top"
      ref={wrapRef}
      style={{ position: "relative", height: "300vh", background: "var(--bg)" }}
    >
      <div
        style={{
          position: "sticky",
          top: 0,
          height: "100vh",
          minHeight: 640,
          overflow: "hidden",
          display: "flex",
          alignItems: "center",
          background: "radial-gradient(130% 110% at 82% -10%,#f4f9f5 0%,#ffffff 58%)",
        }}
      >
        <div
          style={{
            maxWidth: 1240,
            margin: "0 auto",
            padding: "84px clamp(20px,4vw,40px) 40px",
            width: "100%",
            display: "flex",
            flexWrap: "wrap",
            alignItems: "center",
            gap: "clamp(28px,4vw,60px)",
          }}
        >
          {/* Left copy */}
          <div style={{ flex: "1 1 380px", minWidth: 300, maxWidth: 580 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 22 }}>
              <span ref={knumRef} style={{ font: "700 12px var(--font-grotesk)", letterSpacing: ".12em", color: "var(--gold)" }}>01</span>
              <span style={{ width: 22, height: 1.5, background: "var(--gold)" }} />
              <span ref={klabRef} style={{ font: "600 11px var(--font-grotesk)", letterSpacing: ".26em", color: "var(--green)" }}>BLUEPRINT</span>
            </div>
            <h1 style={{ margin: 0, font: "800 clamp(40px,6.6vw,78px)/0.98 var(--font-jakarta)", letterSpacing: "-.03em", color: "var(--ink)" }}>
              <span style={{ display: "block" }}>Built Strong.</span>
              <span ref={h1bRef} style={{ display: "block", opacity: 0, color: "var(--gold)" }}>Built Volttam.</span>
            </h1>
            <p ref={subRef} style={{ margin: "22px 0 0", maxWidth: 440, font: "500 clamp(15px,1.5vw,17px)/1.6 var(--font-jakarta)", color: "var(--body)", opacity: 0 }}>
              One brand for premium paint and landmark real estate. Engineered, primed and finished to a standard that lasts.
            </p>
            <div ref={ctaRef} style={{ display: "flex", flexWrap: "wrap", gap: 12, marginTop: 30, opacity: 0 }}>
              <Link href="#properties" style={{ display: "inline-flex", alignItems: "center", gap: 8, padding: "15px 24px", borderRadius: 14, background: "linear-gradient(180deg,var(--gold-lt),var(--gold))", color: "#231703", font: "700 15px var(--font-jakarta)", boxShadow: "0 12px 26px -10px rgba(196,146,43,.55)" }}>
                Explore Properties →
              </Link>
              <Link href="#paint" style={{ display: "inline-flex", alignItems: "center", gap: 9, padding: "15px 22px", borderRadius: 14, background: "#fff", border: "1px solid var(--line)", color: "var(--ink)", font: "700 15px var(--font-jakarta)" }}>
                <span style={{ display: "inline-flex", width: 20, height: 20, borderRadius: "50%", background: "var(--green)", color: "#fff", alignItems: "center", justifyContent: "center", fontSize: 9 }}>▶</span>
                Watch the Build
              </Link>
            </div>
            <div ref={statsRef} style={{ display: "flex", gap: "clamp(18px,3vw,34px)", marginTop: 38, opacity: 0 }}>
              {[
                { val: "8+", label: "YEARS" },
                { val: "50K+", label: "CLIENTS" },
                { val: "120+", label: "HOMES" },
              ].map(({ val, label }, i) => (
                <div key={label} style={{ display: "flex", alignItems: "center", gap: "clamp(18px,3vw,34px)" }}>
                  {i > 0 && <div style={{ width: 1, background: "var(--line)", alignSelf: "stretch" }} />}
                  <div>
                    <div style={{ font: "800 24px var(--font-jakarta)", color: "var(--ink)" }}>{val}</div>
                    <div style={{ font: "600 11px var(--font-grotesk)", letterSpacing: ".1em", color: "var(--muted)", marginTop: 3 }}>{label}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Right frame card */}
          <div style={{ flex: "1 1 380px", minWidth: 300, display: "flex", justifyContent: "center" }}>
            <div
              style={{
                position: "relative",
                width: "min(440px,86vw)",
                aspectRatio: "3/4",
                borderRadius: 26,
                overflow: "hidden",
                background: "#fff",
                boxShadow: "0 50px 90px -34px rgba(14,58,36,.5),0 0 0 1px rgba(14,58,36,.06)",
              }}
            >
              <div
                ref={zoomRef}
                style={{ position: "absolute", inset: 0, willChange: "transform", background: "#f6f7f5" }}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  ref={imgRef}
                  src="/frames/f00.jpg"
                  alt="Volttam residence under construction"
                  style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", objectPosition: "center" }}
                />
              </div>

              {/* Load bar */}
              <div ref={loadbarRef} style={{ position: "absolute", left: 14, right: 14, bottom: 14, height: 3, borderRadius: 3, background: "rgba(14,58,36,.12)", overflow: "hidden", opacity: 0, transition: "opacity .4s", zIndex: 4 }}>
                <div ref={loadfillRef} style={{ height: "100%", width: "0%", background: "linear-gradient(90deg,var(--green),var(--gold))", transition: "width .2s" }} />
              </div>

              {/* FOR SALE badge */}
              <div ref={badgeRef} style={{ position: "absolute", left: 14, top: 14, display: "inline-flex", alignItems: "center", gap: 6, padding: "7px 12px", borderRadius: 30, background: "rgba(255,255,255,.86)", backdropFilter: "blur(6px)", font: "700 10px var(--font-grotesk)", letterSpacing: ".14em", color: "var(--green)", opacity: 0 }}>
                ● FOR SALE
              </div>

              {/* % counter */}
              <div style={{ position: "absolute", right: 14, top: 14, textAlign: "right", padding: "8px 12px", borderRadius: 14, background: "rgba(14,58,36,.82)", backdropFilter: "blur(6px)" }}>
                <div ref={pctRef} style={{ font: "700 17px var(--font-grotesk)", color: "var(--gold-lt)", lineHeight: 1, fontVariantNumeric: "tabular-nums" }}>0%</div>
                <div style={{ font: "600 8px var(--font-grotesk)", letterSpacing: ".2em", color: "rgba(255,255,255,.6)", marginTop: 3 }}>BUILT</div>
              </div>

              {/* Property label */}
              <div ref={badge2Ref} style={{ position: "absolute", left: 0, right: 0, bottom: 0, padding: "46px 16px 16px", background: "linear-gradient(180deg,transparent,rgba(8,26,16,.78))", opacity: 0 }}>
                <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between", gap: 12 }}>
                  <div>
                    <div style={{ font: "800 18px var(--font-jakarta)", color: "#fff" }}>Skyline Twin Duplex</div>
                    <div style={{ font: "500 12px var(--font-jakarta)", color: "rgba(255,255,255,.72)", marginTop: 2 }}>Lekki Phase 1, Lagos</div>
                  </div>
                  <div style={{ padding: "8px 13px", borderRadius: 12, background: "linear-gradient(180deg,var(--gold-lt),var(--gold))", font: "800 15px var(--font-jakarta)", color: "#231703", whiteSpace: "nowrap" }}>₦450M</div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Scroll cue */}
        <div ref={cueRef} style={{ position: "absolute", left: "50%", transform: "translateX(-50%)", bottom: 26, display: "flex", flexDirection: "column", alignItems: "center", gap: 7, color: "var(--muted)" }}>
          <span style={{ font: "600 10px var(--font-grotesk)", letterSpacing: ".26em" }}>SCROLL TO BUILD</span>
          <span style={{ animation: "cueB 1.6s ease-in-out infinite", fontSize: 17, lineHeight: 1 }}>⌄</span>
        </div>
      </div>
    </section>
  );
}
