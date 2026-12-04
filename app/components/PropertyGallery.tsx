"use client";

import { useState } from "react";
import ProtectedImage from "@/app/components/ProtectedImage";

interface Props {
  images: string[];
  altPrefix: string;
}

export default function PropertyGallery({ images, altPrefix }: Props) {
  const [active, setActive] = useState(0);

  return (
    <div>
      {/* Main image */}
      <div
        style={{
          position: "relative",
          height: "clamp(280px,40vw,500px)",
          borderRadius: 20,
          overflow: "hidden",
          background: "#f0f2f0",
          marginBottom: 10,
        }}
      >
        <ProtectedImage
          src={images[active]}
          alt={`${altPrefix} — property image ${active + 1} of ${images.length}`}
          fill
          sizes="(max-width: 767px) 100vw, (max-width: 1240px) 60vw, 740px"
          style={{ objectFit: "cover", objectPosition: "center" }}
          priority={active === 0}
        />
        {/* Nav arrows */}
        {images.length > 1 && (
          <>
            <button
              onClick={() => setActive((i) => (i - 1 + images.length) % images.length)}
              aria-label="Previous image"
              style={{
                position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)",
                width: 38, height: 38, borderRadius: "50%", border: "none",
                background: "rgba(255,255,255,.88)", cursor: "pointer", fontSize: 16,
                display: "flex", alignItems: "center", justifyContent: "center",
                boxShadow: "0 2px 10px rgba(0,0,0,.15)",
              }}
            >
              ‹
            </button>
            <button
              onClick={() => setActive((i) => (i + 1) % images.length)}
              aria-label="Next image"
              style={{
                position: "absolute", right: 12, top: "50%", transform: "translateY(-50%)",
                width: 38, height: 38, borderRadius: "50%", border: "none",
                background: "rgba(255,255,255,.88)", cursor: "pointer", fontSize: 16,
                display: "flex", alignItems: "center", justifyContent: "center",
                boxShadow: "0 2px 10px rgba(0,0,0,.15)",
              }}
            >
              ›
            </button>
          </>
        )}
        {/* Counter */}
        <div style={{ position: "absolute", bottom: 12, right: 12, padding: "5px 10px", borderRadius: 20, background: "rgba(14,58,36,.7)", font: "600 11px var(--font-grotesk)", color: "#fff", backdropFilter: "blur(4px)" }}>
          {active + 1} / {images.length}
        </div>
      </div>

      {/* Thumbnails */}
      {images.length > 1 && (
        <div style={{ display: "flex", gap: 8 }}>
          {images.map((src, i) => (
            <button
              key={src}
              onClick={() => setActive(i)}
              aria-label={`View image ${i + 1}`}
              style={{
                flex: 1,
                aspectRatio: "4/3",
                position: "relative",
                borderRadius: 10,
                overflow: "hidden",
                border: i === active ? "2.5px solid var(--gold)" : "2.5px solid transparent",
                cursor: "pointer",
                padding: 0,
                background: "#f0f2f0",
                transition: "border-color .2s",
              }}
            >
              <ProtectedImage src={src} alt={`${altPrefix} thumbnail ${i + 1}`} fill sizes="120px" style={{ objectFit: "cover" }} />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
