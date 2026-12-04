export default function JournalLoading() {
  return (
    <div className="j-shell" style={{ padding: "60px 0" }} aria-busy="true">
      <div className="j-eyebrow">LOADING JOURNAL</div>
      <div style={{ marginTop: 14, height: 44, width: "min(100%, 600px)", borderRadius: 10, background: "var(--surface)" }} />
      <div className="j-grid" style={{ marginTop: 40 }}>
        {[0, 1, 2].map((i) => (
          <div key={i}>
            <div style={{ aspectRatio: "16 / 10", borderRadius: 16, background: "var(--surface)" }} />
            <div style={{ marginTop: 14, height: 20, width: "80%", borderRadius: 8, background: "var(--surface)" }} />
            <div style={{ marginTop: 8, height: 14, width: "95%", borderRadius: 6, background: "var(--surface)" }} />
          </div>
        ))}
      </div>
    </div>
  );
}
