"use client";

import { useState } from "react";
import { useAccount, useConnect, useDisconnect } from "wagmi";
import { SOURCE_CHAINS, type SourceChain } from "@/lib/chains";
import { useBridge, type BridgeStep } from "@/lib/useBridge";

const STEP_ORDER: BridgeStep[] = ["approving", "burning", "attesting", "minting"];
const STEP_LABELS: Record<string, string> = {
  approve: "Approve", burn: "Burn", attestation: "Attest", mint: "Mint",
  idle: "", done: "", error: "",
};

const CHAIN_COLORS: Record<number, string> = {
  1: "#627EEA", 8453: "#0052FF", 42161: "#28A0F0",
  10: "#FF0420", 137: "#8247E5", 43114: "#E84142",
};

const short = (a?: string | null) =>
  a ? `${a.slice(0, 6)}…${a.slice(-4)}` : "";

export default function Bridge() {
  const { address, isConnected, chain } = useAccount();
  const { connect, connectors } = useConnect();
  const { disconnect } = useDisconnect();

  const [src, setSrc] = useState<SourceChain>(SOURCE_CHAINS[0]);
  const [amount, setAmount] = useState("1.00");
  const [showChainPicker, setShowChainPicker] = useState(false);

  const { step, logs, error, txHash, bridge, reset } = useBridge();
  const busy = ["approving", "burning", "attesting", "minting"].includes(step);

  const handleBridge = () => {
    if (!amount || parseFloat(amount) <= 0) return;
    bridge(src, amount);
  };

  const handleConnect = () => {
    const inj = connectors.find((c) => c.id === "injected");
    if (inj) connect({ connector: inj });
  };

  return (
    <div className="w-full flex flex-col gap-3">
      {/* Banner */}
      <div className="banner pending">
        <strong>Arc Mainnet is in preview.</strong>
        <span>Attestation may take 5-10 min until Circle enables production IRIS for domain 26.</span>
        <span className="warn">Operations with real funds.</span>
      </div>

      {/* Bridge Widget */}
      <div className="bridge-widget">
        {/* From */}
        <div className="bridge-section">
          <div className="bridge-label">From</div>
          <div className="bridge-chain-row">
            <button
              className={`bridge-chain-btn ${showChainPicker ? "active" : ""}`}
              onClick={() => setShowChainPicker(!showChainPicker)}
            >
              <span
                className="bridge-chain-icon"
                style={{ background: CHAIN_COLORS[src.id] ?? "#5B8DEF" }}
              >
                {src.name[0]}
              </span>
              {src.name}
              <span style={{ marginLeft: 2, fontSize: 10, color: "var(--text-3)" }}>▾</span>
            </button>
          </div>

          {/* Chain Picker Dropdown */}
          {showChainPicker && (
            <div style={{
              marginTop: 8,
              background: "var(--bg)",
              border: "1px solid var(--border)",
              borderRadius: "var(--radius-xs)",
              padding: 4,
              display: "flex",
              flexDirection: "column",
              gap: 2,
            }}>
              {SOURCE_CHAINS.map((c) => (
                <button
                  key={c.id}
                  onClick={() => { setSrc(c); setShowChainPicker(false); }}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 8,
                    width: "100%",
                    padding: "8px 10px",
                    background: src.id === c.id ? "var(--accent-dim)" : "transparent",
                    border: "1px solid transparent",
                    borderRadius: "var(--radius-xs)",
                    color: src.id === c.id ? "var(--accent)" : "var(--text)",
                    fontSize: 13,
                    fontWeight: 500,
                    fontFamily: "inherit",
                    cursor: "pointer",
                    textAlign: "left",
                  }}
                  onMouseEnter={(e) => { if (src.id !== c.id) e.currentTarget.style.background = "var(--surface-2)"; }}
                  onMouseLeave={(e) => { if (src.id !== c.id) e.currentTarget.style.background = "transparent"; }}
                >
                  <span
                    className="bridge-chain-icon"
                    style={{ background: CHAIN_COLORS[c.id] ?? "#5B8DEF" }}
                  >
                    {c.name[0]}
                  </span>
                  {c.name}
                </button>
              ))}
            </div>
          )}

          <input
            className="bridge-amount-input"
            value={amount}
            inputMode="decimal"
            placeholder="0"
            onChange={(e) => setAmount(e.target.value)}
          />
          <div className="bridge-token-label">USDC</div>
        </div>

        {/* Swap Arrow */}
        <div className="bridge-swap-row">
          <button className="bridge-swap-btn" title="Swap direction">↓</button>
        </div>

        {/* To */}
        <div className="bridge-section">
          <div className="bridge-label">To</div>
          <div className="bridge-chain-row">
            <span className="bridge-chain-btn" style={{ cursor: "default" }}>
              <span className="bridge-chain-icon" style={{ background: "#30D99A" }}>A</span>
              Arc Mainnet
            </span>
          </div>
        </div>

        {/* Meta */}
        <div className="bridge-meta">
          <span className="bridge-meta-time">⏱ ~30 sec</span>
          <span className="bridge-meta-arrow">→</span>
          <span>Arc</span>
        </div>
      </div>

      {/* Connect / Bridge */}
      {!isConnected ? (
        <button className="btn-connect" onClick={handleConnect}>
          Connect Wallet
        </button>
      ) : (
        <>
          <div className="wallet-bar">
            <div className="wallet-bar-left">
              <span className="wallet-dot" />
              <span className="wallet-bar-addr">{short(address)}</span>
              <span className="wallet-bar-name">{chain?.name}</span>
            </div>
            <button className="wallet-bar-disconnect" onClick={() => disconnect()}>
              Disconnect
            </button>
          </div>

          <button
            className="btn-connect"
            disabled={!amount || parseFloat(amount) <= 0 || busy}
            onClick={handleBridge}
          >
            {busy ? "Bridging…" : step === "done" ? "Bridge Again" : `Bridge ${amount || "0"} USDC`}
          </button>
        </>
      )}

      {/* Steps */}
      {busy && (
        <div className="steps">
          {STEP_ORDER.map((s) => (
            <div key={s} className="step">
              <span className={`dot ${step === s ? "active" : STEP_ORDER.indexOf(step) > STEP_ORDER.indexOf(s) ? "done" : "idle"}`} />
              <span className="label">{STEP_LABELS[s]}</span>
            </div>
          ))}
        </div>
      )}

      {/* Status */}
      {finalState(step) && !busy && (
        <div style={{ textAlign: "center" }}>
          {step === "error" ? (
            <span className="status-err">Failed</span>
          ) : (
            <span className="status-ok">✓ Complete</span>
          )}
        </div>
      )}

      {/* Error */}
      {error && (
        <div style={{
          padding: "10px 12px",
          borderRadius: "var(--radius-xs)",
          background: "var(--red-dim)",
          border: "1px solid rgba(239,83,80,0.15)",
          color: "var(--red)",
          fontSize: 12,
        }}>
          {error}
        </div>
      )}

      {/* Log */}
      {logs.length > 0 && (
        <div className="log-box">
          {logs.map((l, i) => (
            <div key={i} className="log-entry">
              <span className="log-time">{l}</span>
            </div>
          ))}
          {txHash && (
            <div className="log-entry" style={{ marginTop: 4 }}>
              <span className="log-time" style={{ color: "var(--accent)" }}>
                Burn tx: {txHash}
              </span>
            </div>
          )}
        </div>
      )}

      {/* Reset */}
      {step === "done" && (
        <button
          onClick={reset}
          style={{
            background: "none",
            border: "none",
            color: "var(--text-3)",
            fontSize: 12,
            cursor: "pointer",
            fontFamily: "inherit",
            textDecoration: "underline",
            textAlign: "center",
          }}
        >
          Reset
        </button>
      )}
    </div>
  );
}

function finalState(step: string): boolean {
  return step === "done" || step === "error";
}
