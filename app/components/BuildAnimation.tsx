"use client";

import { useEffect, useRef } from "react";

const TOTAL_FRAMES = 40;
const pad = (n: number) => `/frames/f${String(n).padStart(2, "0")}.jpg`;

function cl(x: number) {
  return Math.max(0, Math.min(1, x));
}

export default function BuildAnimation() {
  const wrapRef = useRef<HTMLDivElement>(null);
  const imgRef = useRef<HTMLImageElement>(null);

  useEffect(() => {
    const wrap = wrapRef.current;
    const img = imgRef.current;
    if (!wrap || !img) return;

    const loaded = new Array(TOTAL_FRAMES).fill(false) as boolean[];
    loaded[0] = true;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      img.src = pad(TOTAL_FRAMES - 1);
      return;
    }

    let active = false;
    let loadIndex = 1;
    let desired = 0;
    let shown = 0;
    let raf: number | null = null;

    const nearest = (t: number): number => {
      if (loaded[t]) return t;
      let lo = t;
      let hi = t;
      while (lo > 0 && !loaded[lo]) lo--;
      while (hi < TOTAL_FRAMES - 1 && !loaded[hi]) hi++;
      if (loaded[hi] && hi - t <= t - lo) return hi;
      if (loaded[lo]) return lo;
      return 0;
    };

    const apply = () => {
      if (!active) return;
      const idx = nearest(desired);
      if (idx !== shown) {
        shown = idx;
        img.src = pad(idx);
      }
    };

    const preloadNext = () => {
      if (!active || loadIndex >= TOTAL_FRAMES) return;
      const i = loadIndex++;
      const pre = new window.Image();
      pre.onload = pre.onerror = () => {
        loaded[i] = true;
        apply();
        preloadNext();
      };
      pre.src = pad(i);
    };

    const frame = () => {
      raf = null;
      const rect = wrap.getBoundingClientRect();
      const total = wrap.offsetHeight - window.innerHeight;
      const p = total > 0 ? cl(-rect.top / total) : 0;
      desired = Math.round(p * (TOTAL_FRAMES - 1));
      apply();
    };

    const onScroll = () => {
      if (raf == null) raf = requestAnimationFrame(frame);
    };

    const io = new IntersectionObserver(
      (entries) => {
        active = entries[0]?.isIntersecting ?? false;
        if (active) {
          preloadNext();
          frame();
        }
      },
      { rootMargin: "300px 0px" },
    );
    io.observe(wrap);

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });

    return () => {
      io.disconnect();
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (raf != null) cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <div
      id="build"
      ref={wrapRef}
      style={{
        position: "relative",
        height: "240vh",
        width: "100%",
        scrollMarginTop: 76,
      }}
    >
      <div
        style={{
          position: "sticky",
          top: 0,
          height: "100vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          overflow: "hidden",
        }}
      >
        <div
          style={{
            position: "relative",
            width: "min(460px,86vw)",
            maxHeight: "84vh",
            aspectRatio: "3/4",
            borderRadius: 26,
            overflow: "hidden",
            background: "#eaf0ec",
            boxShadow: "0 36px 70px -32px rgba(14,58,36,.4),0 0 0 1px var(--line)",
          }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            ref={imgRef}
            src="/frames/f00.jpg"
            alt="Volttam building construction animation"
            style={{
              position: "absolute",
              inset: 0,
              width: "100%",
              height: "100%",
              objectFit: "cover",
              objectPosition: "center",
            }}
          />
        </div>
      </div>
    </div>
  );
}