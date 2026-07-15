import { defineChain } from "viem";

export const arcMainnet = defineChain({
  id: 5042002,
  name: "Arc",
  nativeCurrency: { name: "USDC", symbol: "USDC", decimals: 18 },
  rpcUrls: {
    default: { http: ["https://rpc.arc.network"] },
  },
  blockExplorers: {
    default: { name: "ArcScan", url: "https://arcscan.app" },
  },
});

export const SOURCE_CHAINS = [
  { id: 1, name: "Ethereum", symbol: "ETH", color: "#627EEA", icon: "Ξ" },
  { id: 8453, name: "Base", symbol: "ETH", color: "#0052FF", icon: "B" },
  { id: 42161, name: "Arbitrum", symbol: "ETH", color: "#28A0F0", icon: "A" },
  { id: 10, name: "Optimism", symbol: "ETH", color: "#FF0420", icon: "O" },
  { id: 137, name: "Polygon", symbol: "POL", color: "#8247E5", icon: "P" },
  { id: 43114, name: "Avalanche", symbol: "AVAX", color: "#E84142", icon: "AV" },
] as const;

export type SourceChain = (typeof SOURCE_CHAINS)[number];

export const CCTP_DOMAIN: Record<number, number> = {
  1: 0,
  8453: 6,
  42161: 3,
  10: 2,
  137: 7,
  43114: 1,
};

export const USDC_ADDR: Record<number, `0x${string}`> = {
  1: "0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48",
  8453: "0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913",
  42161: "0xaf88d065e77c8cC2239327C5EDb3A432268e5831",
  10: "0x0b2C639c533813f4Aa9D7837CAf62653d097Ff85",
  137: "0x3c499c542cEF5E3811e1192ce70d8cC03d5c3359",
  43114: "0xB97EF9Ef8734C71904D8002F8b6Bc66Dd9c48a6E",
};

export const MESSENGER_ADDR: Record<number, `0x${string}`> = {
  1: "0x28b5a0e9C621a5BadaA536219b3e21E8f1d5cD8e",
  8453: "0x28b5a0e9C621a5BadaA536219b3e21E8f1d5cD8e",
  42161: "0x28b5a0e9C621a5BadaA536219b3e21E8f1d5cD8e",
  10: "0x28b5a0e9C621a5BadaA536219b3e21E8f1d5cD8e",
  137: "0x28b5a0e9C621a5BadaA536219b3e21E8f1d5cD8e",
  43114: "0x28b5a0e9C621a5BadaA536219b3e21E8f1d5cD8e",
};

export const ARC_DOMAIN = 26;
export const IRIS_URL = "https://iris-api.circle.com/v1/attestations";
