export default function ArticleLoading() {
  return (
    <div className="j-shell" style={{ padding: "48px 0" }} aria-busy="true">
      <div style={{ height: 18, width: 220, borderRadius: 8, background: "var(--surface)" }} />
      <div style={{ margin: "28px auto", height: 54, width: "min(100%, 760px)", borderRadius: 12, background: "var(--surface)" }} />
      <div style={{ aspectRatio: "16 / 8", borderRadius: 20, background: "var(--surface)" }} />
      <div style={{ maxWidth: 720, margin: "40px auto 0" }}>
        {[0, 1, 2, 3].map((i) => (
          <div key={i} style={{ height: 16, marginBottom: 14, borderRadius: 6, background: "var(--surface)", width: i === 3 ? "70%" : "100%" }} />
        ))}
      </div>
    </div>
  );
}
