"use client";

import { useState } from "react";
import dynamic from "next/dynamic";
import type { NetworkMode } from "@/lib/chains";

const Bridge = dynamic(() => import("@/components/Bridge"), { ssr: false });

export default function Home() {
  const [mode, setMode] = useState<NetworkMode>("testnet");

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
      position: "relative",
      zIndex: 1,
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
            width: 34,
            height: 34,
            borderRadius: 10,
            background: "linear-gradient(135deg, var(--accent), #a78bfa)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontWeight: 700,
            fontSize: 15,
            color: "#fff",
            flexShrink: 0,
            boxShadow: "0 4px 16px rgba(79, 110, 247, 0.25)",
          }}>A</div>
          <span style={{ fontSize: 18, fontWeight: 700, letterSpacing: "-0.03em", color: "var(--text)" }}>
            Arc Bridge
          </span>
        </div>
        <div className="toggle">
          <button
            className={mode === "testnet" ? "active" : ""}
            onClick={() => setMode("testnet")}
          >
            Testnet
          </button>
          <button
            className={mode === "mainnet" ? "active" : ""}
            onClick={() => setMode("mainnet")}
          >
            Mainnet
          </button>
        </div>
      </header>

      {/* Description */}
      <p style={{ fontSize: 13, color: "var(--text-2)", lineHeight: 1.7 }}>
        Native USDC bridge via Circle CCTP V2 — burn, attest, mint. No wraps, no pools.
      </p>

      <Bridge mode={mode} />

      <footer className="footer">
        Circle App Kit · CCTP V2 ·{" "}
        {mode === "testnet" ? "Arc Testnet (5042002)" : "Arc Mainnet (5042)"}
      </footer>
    </div>
  );
}
