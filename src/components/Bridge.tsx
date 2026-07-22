"use client";

import { useState } from "react";
import { useAccount, useConnect, useDisconnect } from "wagmi";
import { SOURCE_CHAINS, type SourceChain } from "@/lib/chains";
import { useBridge, type BridgeStep } from "@/lib/useBridge";

const STEP_ORDER: BridgeStep[] = ["approving", "burning", "attesting", "minting"];
const STEP_LABELS: Record<string, string> = {
  approving: "Approve", burning: "Burn", attesting: "Attest", minting: "Mint",
};

const CHAIN_COLORS: Record<number, string> = {
  1: "#627EEA", 8453: "#0052FF", 42161: "#28A0F0",
  10: "#FF0420", 137: "#8247E5", 43114: "#E84142",
};

const short = (a?: string | null) => a ? `${a.slice(0, 6)}…${a.slice(-4)}` : "";

export default function Bridge() {
  const { address, isConnected, chain } = useAccount();
  const { connect, connectors } = useConnect();
  const { disconnect } = useDisconnect();

  const [src, setSrc] = useState<SourceChain>(SOURCE_CHAINS[0]);
  const [amount, setAmount] = useState("1.00");
  const [showPicker, setShowPicker] = useState(false);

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
      <div className="glass-card">
        {/* From */}
        <div className="bridge-section">
          <div className="bridge-label">From</div>
          <div className="bridge-chain-row">
            <button
              className={`bridge-chain-btn ${showPicker ? "active" : ""}`}
              onClick={() => setShowPicker(!showPicker)}
            >
              <span className="bridge-chain-icon" style={{ background: CHAIN_COLORS[src.id] ?? "#4F6EF7" }}>
                {src.name[0]}
              </span>
              {src.name}
              <span style={{ marginLeft: 4, fontSize: 10, color: "var(--text-3)" }}>▾</span>
            </button>
          </div>

          {showPicker && (
            <div className="chain-picker">
              {SOURCE_CHAINS.map((c) => (
                <button
                  key={c.id}
                  className={`chain-option ${src.id === c.id ? "selected" : ""}`}
                  onClick={() => { setSrc(c); setShowPicker(false); }}
                >
                  <span className="bridge-chain-icon" style={{ background: CHAIN_COLORS[c.id] ?? "#4F6EF7" }}>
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

        {/* Swap */}
        <div className="bridge-swap-row">
          <button className="bridge-swap-btn">↓</button>
        </div>

        {/* To */}
        <div className="bridge-section">
          <div className="bridge-label">To</div>
          <div className="bridge-chain-row">
            <span className="bridge-chain-btn" style={{ cursor: "default" }}>
              <span className="bridge-chain-icon" style={{ background: "#10B981" }}>A</span>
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
        <button className="glass-btn primary full" onClick={handleConnect}>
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
            <button className="wallet-bar-disconnect" onClick={() => disconnect()}>Disconnect</button>
          </div>

          <button
            className="glass-btn primary full"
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

      {/* Done */}
      {step === "done" && !busy && (
        <div className="done-box">✓ Bridge complete! USDC will appear on Arc shortly.</div>
      )}

      {/* Error */}
      {error && <div className="error-box">{error}</div>}

      {/* Log */}
      {logs.length > 0 && (
        <div className="log-box">
          {logs.map((l, i) => (
            <div key={i} className="log-entry">
              <span className="log-text">{l}</span>
            </div>
          ))}
          {txHash && (
            <div className="log-entry" style={{ marginTop: 4 }}>
              <span className="log-text" style={{ color: "var(--accent)" }}>Burn tx: {txHash}</span>
            </div>
          )}
        </div>
      )}

      {/* Reset */}
      {step === "done" && (
        <button className="glass-btn full" onClick={reset} style={{ color: "var(--text-3)" }}>
          Reset
        </button>
      )}
    </div>
  );
}
