"use client";

import dynamic from "next/dynamic";

const Bridge = dynamic(() => import("@/components/Bridge"), { ssr: false });

export default function Home() {
  return (
    <div style={{
      width: "100%",
      maxWidth: 480,
      margin: "0 auto",
      padding: "16px",
      display: "flex",
      flexDirection: "column",
      gap: 16,
      minHeight: "100dvh",
    }}>
      {/* Header */}
      <header style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        padding: "4px 0",
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div style={{
            width: 32,
            height: 32,
            borderRadius: 10,
            background: "linear-gradient(135deg, var(--accent), #a78bfa)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontWeight: 700,
            fontSize: 14,
            color: "#fff",
            flexShrink: 0,
          }}>A</div>
          <span style={{ fontSize: 18, fontWeight: 700, letterSpacing: "-0.03em" }}>
            Arc Bridge
          </span>
        </div>
        <div className="toggle">
          <button className="active">Testnet</button>
          <button>Mainnet</button>
        </div>
      </header>

      {/* Description */}
      <p style={{ fontSize: 13, color: "var(--text-3)", lineHeight: 1.6 }}>
        Native USDC bridge via Circle CCTP V2 — burn, attest, mint. No wraps, no pools.
        {" "}
        <a
          href="https://faucet.circle.com"
          target="_blank"
          rel="noreferrer"
          style={{ color: "var(--accent)", textDecoration: "none" }}
        >
          Faucet
        </a>
      </p>

      {/* Bridge */}
      <Bridge />

      {/* Footer */}
      <footer className="footer">
        Circle App Kit · CCTP V2 ·{" "}
        <a href="https://arcscan.app" target="_blank" rel="noreferrer">Arc</a>
      </footer>
    </div>
  );
}
