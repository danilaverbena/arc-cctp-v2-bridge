"use client";

import { useState, useCallback } from "react";
import { useAccount, useWriteContract, useSwitchChain } from "wagmi";
import { parseUnits } from "viem";
import {
  SOURCE_CHAINS,
  USDC_ADDR,
  MESSENGER_ADDR,
  CCTP_DOMAIN,
  ARC_DOMAIN,
  IRIS_URL,
  type SourceChain,
} from "./chains";
import { ERC20_ABI, TOKEN_MESSENGER_V2_ABI } from "./abis";

export type BridgeStep = "idle" | "approving" | "burning" | "attesting" | "minting" | "done" | "error";

export interface BridgeState {
  step: BridgeStep;
  logs: string[];
  error: string;
  txHash: string;
}

function toBytes32(addr: string): `0x${string}` {
  return `0x${addr.toLowerCase().slice(2).padStart(64, "0")}` as `0x${string}`;
}

export function useBridge() {
  const { address, chain } = useAccount();
  const { switchChainAsync } = useSwitchChain();
  const { writeContractAsync } = useWriteContract();

  const [state, setState] = useState<BridgeState>({
    step: "idle",
    logs: [],
    error: "",
    txHash: "",
  });

  const log = useCallback((msg: string) => {
    setState((s) => ({
      ...s,
      logs: [...s.logs, `[${new Date().toLocaleTimeString()}] ${msg}`],
    }));
  }, []);

  const fetchAttestation = useCallback(
    async (burnTx: string, srcDomain: number) => {
      log("Polling IRIS for attestation...");
      for (let i = 0; i < 120; i++) {
        try {
          const r = await fetch(`${IRIS_URL}/${burnTx}?sourceDomain=${srcDomain}`);
          if (r.ok) {
            const d = await r.json();
            if (d.status === "complete" && d.attestation) {
              log("Attestation received");
              return d.attestation as string;
            }
          }
        } catch {}
        await new Promise((r) => setTimeout(r, 5000));
        if (i % 12 === 0 && i > 0) log(`Still waiting... (${i * 5}s)`);
      }
      throw new Error("Attestation timeout (10 min)");
    },
    [log]
  );

  const bridge = useCallback(
    async (src: SourceChain, amount: string) => {
      if (!address) return;
      setState({ step: "idle", logs: [], error: "", txHash: "" });

      const usdc = USDC_ADDR[src.id];
      const messenger = MESSENGER_ADDR[src.id];
      const srcDomain = CCTP_DOMAIN[src.id];
      const wei = parseUnits(amount, 6);
      const maxFee = parseUnits("0.01", 6);

      try {
        if (chain?.id !== src.id) {
          log(`Switching to ${src.name}...`);
          await switchChainAsync({ chainId: src.id as 1 | 8453 | 42161 | 10 | 137 | 43114 });
          await new Promise((r) => setTimeout(r, 1500));
        }

        // 1. Approve
        setState((s) => ({ ...s, step: "approving" }));
        log(`Approving ${amount} USDC...`);
        const approveHash = await writeContractAsync({
          address: usdc,
          abi: ERC20_ABI,
          functionName: "approve",
          args: [messenger, wei],
        });
        log(`Approve tx: ${approveHash}`);

        // 2. Burn
        setState((s) => ({ ...s, step: "burning" }));
        log(`Burning ${amount} USDC on ${src.name}...`);
        const burnHash = await writeContractAsync({
          address: messenger,
          abi: TOKEN_MESSENGER_V2_ABI,
          functionName: "depositForBurn",
          args: [
            wei,
            ARC_DOMAIN,
            toBytes32(address),
            usdc,
            "0x0000000000000000000000000000000000000000" as `0x${string}`,
            maxFee,
            1000,
          ],
        });
        setState((s) => ({ ...s, txHash: burnHash }));
        log(`Burn tx: ${burnHash}`);

        // 3. Attest
        setState((s) => ({ ...s, step: "attesting" }));
        const attestation = await fetchAttestation(burnHash, srcDomain);

        // 4. Done
        setState((s) => ({ ...s, step: "done" }));
        log("Bridge complete!");
        log(`Attestation: ${attestation.slice(0, 30)}...`);
        log("USDC will be minted on Arc by Circle relayer.");
      } catch (err: unknown) {
        const msg = err instanceof Error ? err.message : "Unknown error";
        setState((s) => ({ ...s, step: "error", error: msg }));
        log(`Error: ${msg}`);
      }
    },
    [address, chain, switchChainAsync, writeContractAsync, fetchAttestation, log]
  );

  const reset = useCallback(() => {
    setState({ step: "idle", logs: [], error: "", txHash: "" });
  }, []);

  return { ...state, bridge, reset };
}
