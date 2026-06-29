"use client";

import { Component, ReactNode } from "react";

interface Props {
  children: ReactNode;
  fallback?: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

export default class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, info: { componentStack: string }) {
    console.error("Volttam ErrorBoundary caught:", error, info.componentStack);
  }

  render() {
    if (this.state.hasError) {
      if (this.props.fallback) return this.props.fallback;
      return (
        <div
          style={{
            minHeight: "40vh",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            gap: 16,
            padding: "clamp(40px,6vw,80px) clamp(20px,4vw,40px)",
            textAlign: "center",
          }}
        >
          <div
            style={{
              width: 56,
              height: 56,
              borderRadius: 16,
              background: "rgba(196,146,43,.12)",
              display: "grid",
              placeItems: "center",
              fontSize: 26,
            }}
          >
            ⚠
          </div>
          <h2
            style={{
              margin: 0,
              font: "700 22px var(--font-jakarta)",
              color: "var(--ink)",
            }}
          >
            Something went wrong
          </h2>
          <p
            style={{
              margin: 0,
              font: "500 15px var(--font-jakarta)",
              color: "var(--body)",
              maxWidth: 360,
            }}
          >
            We hit an unexpected error. Please refresh the page or contact us if
            the problem persists.
          </p>
          <button
            onClick={() => window.location.reload()}
            style={{
              padding: "12px 24px",
              borderRadius: 12,
              border: "none",
              background: "var(--green-deep)",
              color: "#fff",
              font: "700 14px var(--font-jakarta)",
              cursor: "pointer",
            }}
          >
            Refresh page
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}
