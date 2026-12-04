import Link from "next/link";

export default function JournalArticleNotFound() {
  return (
    <section className="j-section">
      <div className="j-shell" style={{ textAlign: "center" }}>
        <div className="j-eyebrow">404 · JOURNAL</div>
        <h1 style={{ margin: "12px 0", font: "800 clamp(30px,5vw,52px)/1.1 var(--font-jakarta)", color: "var(--ink)" }}>
          That guide isn&apos;t here.
        </h1>
        <p style={{ color: "var(--body)", marginBottom: 24 }}>
          It may have moved. Start from the Journal index or search for the topic you need.
        </p>
        <div style={{ display: "flex", gap: 10, justifyContent: "center", flexWrap: "wrap" }}>
          <Link href="/journal" className="j-button" data-variant="primary">Browse the Journal</Link>
          <Link href="/journal/search" className="j-button" data-variant="secondary">Search guides</Link>
        </div>
      </div>
    </section>
  );
}
