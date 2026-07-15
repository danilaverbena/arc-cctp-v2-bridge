"use client";

import { useState } from "react";
import { useAccount, useConnect, useDisconnect } from "wagmi";
import { SOURCE_CHAINS, type SourceChain } from "@/lib/chains";
import { useBridge, type BridgeStep } from "@/lib/useBridge";

const STEP_ORDER: BridgeStep[] = ["approving", "burning", "attesting", "minting"];

function StepDot({ step, current }: { step: BridgeStep; current: BridgeStep }) {
  const idx = STEP_ORDER.indexOf(step);
  const cur = STEP_ORDER.indexOf(current);
  const color =
    current === step
      ? "bg-yellow-400 animate-pulse"
      : cur > idx
        ? "bg-green-400"
        : "bg-gray-600";
  return (
    <div className="flex items-center gap-2 flex-1">
      <div className={`w-2 h-2 rounded-full ${color}`} />
      <span className="text-[10px] text-white/40 capitalize">{step}</span>
    </div>
  );
}

export default function Bridge() {
  const { address, isConnected, chain } = useAccount();
  const { connect, connectors } = useConnect();
  const { disconnect } = useDisconnect();

  const [src, setSrc] = useState<SourceChain>(SOURCE_CHAINS[0]);
  const [amount, setAmount] = useState("");

  const { step, logs, error, txHash, bridge, reset } = useBridge();

  const busy = ["approving", "burning", "attesting", "minting"].includes(step);

  const handleBridge = () => {
    if (!amount || parseFloat(amount) <= 0) return;
    bridge(src, amount);
  };

  return (
    <div className="w-full max-w-lg mx-auto flex flex-col gap-4">
      {/* Banner */}
      <div className="flex items-start gap-2 px-4 py-3 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-400 text-sm">
        <span className="mt-0.5">⚠</span>
        <span>
          Arc Mainnet is in preview. Attestation may take 5-10 min until Circle
          enables production IRIS for domain 26.
        </span>
      </div>

      {/* Card */}
      <div className="glass rounded-2xl p-5 flex flex-col gap-4">
        {/* From */}
        <div>
          <p className="text-xs text-white/40 mb-2 font-medium">From</p>
          <div className="flex flex-wrap gap-2">
            {SOURCE_CHAINS.map((c) => (
              <button
                key={c.id}
                onClick={() => setSrc(c)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all cursor-pointer ${
                  src.id === c.id ? "border-2" : "border border-white/10 hover:border-white/20"
                }`}
                style={{
                  borderColor: src.id === c.id ? c.color : undefined,
                  background: src.id === c.id ? `${c.color}20` : "rgba(255,255,255,0.03)",
                }}
              >
                <span className="font-bold" style={{ color: c.color }}>{c.icon}</span>
                {c.name}
              </button>
            ))}
          </div>
        </div>

        {/* To */}
        <div className="flex items-center justify-between px-3 py-2.5 rounded-xl bg-white/3 border border-white/5">
          <span className="text-xs text-white/40 font-medium">To</span>
          <span className="text-sm font-medium text-emerald-400">→ Arc Mainnet</span>
        </div>

        {/* Amount */}
        <div>
          <label className="text-xs text-white/40 font-medium mb-1.5 block">
            Amount (USDC)
          </label>
          <input
            type="number"
            placeholder="0.00"
            step="0.000001"
            min="0"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-white/20 font-mono text-lg outline-none focus:border-indigo-500/40 transition-colors"
          />
        </div>

        {/* Time */}
        <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-white/3 border border-white/5 text-xs text-white/40">
          <span>⏱</span>
          <span>~5-10 min</span>
          <span className="ml-auto">→</span>
          <span className="text-emerald-400">Arc</span>
        </div>

        {/* Progress */}
        {step !== "idle" && step !== "done" && step !== "error" && (
          <div>
            <p className="text-xs text-white/50 mb-2">
              {step === "approving" && "Approving USDC..."}
              {step === "burning" && "Burning on source chain..."}
              {step === "attesting" && "Waiting for attestation..."}
              {step === "minting" && "Minting on Arc..."}
            </p>
            <div className="flex gap-2">
              {STEP_ORDER.map((s) => (
                <StepDot key={s} step={s} current={step} />
              ))}
            </div>
          </div>
        )}

        {/* Done */}
        {step === "done" && (
          <div className="px-3 py-2 rounded-lg bg-green-500/10 border border-green-500/20 text-green-400 text-xs">
            Bridge complete! USDC will appear on Arc shortly.
          </div>
        )}

        {/* Actions */}
        {!isConnected ? (
          <button
            onClick={() => {
              const inj = connectors.find((c) => c.id === "injected");
              if (inj) connect({ connector: inj });
            }}
            className="w-full py-3.5 rounded-xl font-medium text-white text-sm bg-indigo-600 hover:bg-indigo-500 transition-colors cursor-pointer"
          >
            Connect Wallet
          </button>
        ) : (
          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between px-3 py-2 rounded-lg bg-white/5 border border-white/10 text-xs">
              <span className="text-white/40 font-mono">
                {address?.slice(0, 6)}...{address?.slice(-4)}
              </span>
              <span className="text-white/30">{chain?.name}</span>
              <button
                onClick={() => disconnect()}
                className="text-white/30 hover:text-white/60 underline cursor-pointer"
              >
                Disconnect
              </button>
            </div>
            <button
              onClick={handleBridge}
              disabled={!amount || parseFloat(amount) <= 0 || busy}
              className="w-full py-3.5 rounded-xl font-medium text-white text-sm bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
            >
              {busy ? "Bridging..." : step === "done" ? "Bridge Again" : `Bridge ${amount || "0"} USDC to Arc`}
            </button>
            {step === "done" && (
              <button
                onClick={reset}
                className="text-xs text-white/30 hover:text-white/50 underline cursor-pointer"
              >
                Reset
              </button>
            )}
          </div>
        )}

        {/* Error */}
        {error && (
          <div className="px-3 py-2 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 text-xs">
            {error}
          </div>
        )}
      </div>

      {/* Logs */}
      {logs.length > 0 && (
        <div className="glass rounded-2xl p-4">
          <p className="text-xs text-white/40 mb-2 font-medium">Log</p>
          <div className="flex flex-col gap-0.5 max-h-40 overflow-y-auto">
            {logs.map((l, i) => (
              <p key={i} className="text-[11px] text-white/50 font-mono break-all">
                {l}
              </p>
            ))}
          </div>
          {txHash && (
            <p className="text-[11px] text-indigo-400 font-mono mt-2 break-all">
              Burn tx: {txHash}
            </p>
          )}
        </div>
      )}

      {/* Info */}
      <div className="glass rounded-2xl p-4">
        <p className="text-xs text-white/40 mb-2 font-medium">CCTP v2 Flow</p>
        <ol className="flex flex-col gap-1 text-xs text-white/30 list-decimal list-inside">
          <li>Approve USDC for TokenMessenger</li>
          <li>Burn USDC via depositForBurn (domain 26)</li>
          <li>Circle IRIS attests the burn</li>
          <li>Relayer mints USDC on Arc</li>
        </ol>
      </div>
    </div>
  );
}
