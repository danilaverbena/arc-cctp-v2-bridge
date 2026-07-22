"use client";

import { useState } from "react";
import { useAccount, useConnect, useDisconnect, useSwitchChain } from "wagmi";
import {
  MAINNET_SOURCES, TESTNET_SOURCES, CCTP_DOMAIN, USDC_ADDR, MESSENGER_ADDR, IRIS_URL,
  arcMainnet, arcTestnet,
  type ChainInfo, type NetworkMode,
} from "@/lib/chains";
import { useBridge, type BridgeStep } from "@/lib/useBridge";

const STEP_ORDER: BridgeStep[] = ["approving", "burning", "attesting", "minting"];
const STEP_LABELS: Record<string, string> = {
  approving: "Approve", burning: "Burn", attesting: "Attest", minting: "Mint",
};

const short = (a?: string | null) => a ? `${a.slice(0, 6)}…${a.slice(-4)}` : "";

interface Props {
  mode: NetworkMode;
}

export default function Bridge({ mode }: Props) {
  const { address, isConnected, chain } = useAccount();
  const { connect, connectors } = useConnect();
  const { disconnect } = useDisconnect();
  const { switchChainAsync } = useSwitchChain();

  const sources = mode === "testnet" ? TESTNET_SOURCES : MAINNET_SOURCES;
  const [src, setSrc] = useState<ChainInfo>(sources[0]);
  const [amount, setAmount] = useState("1.00");
  const [showPicker, setShowPicker] = useState(false);

  const { step, logs, error, txHash, bridge, reset } = useBridge();
  const busy = ["approving", "burning", "attesting", "minting"].includes(step);

  const destName = mode === "testnet" ? "Arc Testnet" : "Arc Mainnet";
  const destDomain = mode === "testnet" ? 26 : 26;
  const arcId = mode === "testnet" ? arcTestnet.id : arcMainnet.id;

  const handleBridge = () => {
    if (!amount || parseFloat(amount) <= 0) return;
    bridge(src, amount, mode);
  };

  const handleConnect = () => {
    const inj = connectors.find((c) => c.id === "injected");
    if (inj) connect({ connector: inj });
  };

  return (
    <div className="w-full flex flex-col gap-3">
      {/* Banner */}
      {mode === "testnet" ? (
        <div className="banner pending">
          <strong>Testnet mode.</strong>
          <span>Get test USDC from the <a href="https://faucet.circle.com" target="_blank" rel="noreferrer" style={{color:"var(--accent)"}}>Circle Faucet</a>.</span>
        </div>
      ) : (
        <div className="banner pending">
          <strong>Arc Mainnet is in preview.</strong>
          <span>Attestation may take 5-10 min until Circle enables production IRIS for domain 26.</span>
          <span className="warn">Operations with real funds.</span>
        </div>
      )}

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
              <span className="bridge-chain-icon" style={{ background: src.color }}>
                {src.name[0]}
              </span>
              {src.name}
              <span style={{ marginLeft: 4, fontSize: 10, color: "var(--text-3)" }}>▾</span>
            </button>
          </div>

          {showPicker && (
            <div className="chain-picker">
              {sources.map((c) => (
                <button
                  key={c.id}
                  className={`chain-option ${src.id === c.id ? "selected" : ""}`}
                  onClick={() => { setSrc(c); setShowPicker(false); }}
                >
                  <span className="bridge-chain-icon" style={{ background: c.color }}>{c.icon}</span>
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
              <span className="bridge-chain-icon" style={{ background: mode === "testnet" ? "#30D99A" : "#10B981" }}>A</span>
              {destName}
            </span>
          </div>
        </div>

        {/* Meta */}
        <div className="bridge-meta">
          <span className="bridge-meta-time">⏱ ~30 sec</span>
          <span className="bridge-meta-arrow">→</span>
          <span>{destName}</span>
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

      {step === "done" && !busy && (
        <div className="done-box">✓ Bridge complete! USDC will appear on {destName} shortly.</div>
      )}

      {error && <div className="error-box">{error}</div>}

      {logs.length > 0 && (
        <div className="log-box">
          {logs.map((l, i) => (
            <div key={i} className="log-entry"><span className="log-text">{l}</span></div>
          ))}
          {txHash && (
            <div className="log-entry" style={{ marginTop: 4 }}>
              <span className="log-text" style={{ color: "var(--accent)" }}>Burn tx: {txHash}</span>
            </div>
          )}
        </div>
      )}

      {step === "done" && (
        <button className="glass-btn full" onClick={reset} style={{ color: "var(--text-3)" }}>Reset</button>
      )}
    </div>
  );
}
