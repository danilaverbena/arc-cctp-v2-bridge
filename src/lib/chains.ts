import { defineChain } from "viem";

export const arcMainnet = defineChain({
  id: 5042,
  name: "Arc",
  nativeCurrency: { name: "USDC", symbol: "USDC", decimals: 18 },
  rpcUrls: { default: { http: ["https://rpc.arc.network"] } },
  blockExplorers: { default: { name: "ArcScan", url: "https://arcscan.app" } },
});

export const arcTestnet = defineChain({
  id: 5042002,
  name: "Arc Testnet",
  nativeCurrency: { name: "USDC", symbol: "USDC", decimals: 18 },
  rpcUrls: { default: { http: ["https://rpc.testnet.arc.network"] } },
  blockExplorers: { default: { name: "ArcScan", url: "https://testnet.arcscan.app" } },
});

export type NetworkMode = "testnet" | "mainnet";

export interface ChainInfo {
  id: number;
  name: string;
  color: string;
  icon: string;
}

export const MAINNET_SOURCES: ChainInfo[] = [
  { id: 1, name: "Ethereum", color: "#627EEA", icon: "Ξ" },
  { id: 8453, name: "Base", color: "#0052FF", icon: "B" },
  { id: 42161, name: "Arbitrum", color: "#28A0F0", icon: "A" },
  { id: 10, name: "Optimism", color: "#FF0420", icon: "O" },
  { id: 137, name: "Polygon", color: "#8247E5", icon: "P" },
  { id: 43114, name: "Avalanche", color: "#E84142", icon: "AV" },
];

export const TESTNET_SOURCES: ChainInfo[] = [
  { id: 11155111, name: "Ethereum Sepolia", color: "#627EEA", icon: "Ξ" },
  { id: 84532, name: "Base Sepolia", color: "#0052FF", icon: "B" },
  { id: 421614, name: "Arbitrum Sepolia", color: "#28A0F0", icon: "A" },
  { id: 11155420, name: "Optimism Sepolia", color: "#FF0420", icon: "O" },
  { id: 80002, name: "Polygon Amoy", color: "#8247E5", icon: "P" },
  { id: 43113, name: "Avalanche Fuji", color: "#E84142", icon: "AV" },
];

export const CCTP_DOMAIN: Record<number, number> = {
  1: 0, 8453: 6, 42161: 3, 10: 2, 137: 7, 43114: 1,
  11155111: 0, 84532: 6, 421614: 3, 11155420: 2, 80002: 7, 43113: 1,
};

export const USDC_ADDR: Record<number, `0x${string}`> = {
  1: "0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48",
  8453: "0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913",
  42161: "0xaf88d065e77c8cC2239327C5EDb3A432268e5831",
  10: "0x0b2C639c533813f4Aa9D7837CAf62653d097Ff85",
  137: "0x3c499c542cEF5E3811e1192ce70d8cC03d5c3359",
  43114: "0xB97EF9Ef8734C71904D8002F8b6Bc66Dd9c48a6E",
  11155111: "0x1c7D4B196Cb0C7B01d743Fbc6116a902379C7238",
  84532: "0x036CbD53842c5426634e7929541eC2318f3dCF7e",
  421614: "0x75faf114eafb1BDbe2F0316DF893fd98CE62D640",
  11155420: "0x5fd84259d66Cd46123540766Be93DFE6D43130D7",
  80002: "0x41E94Eb019C0762f9Bfcf9Fb1E58725BfB0e7582",
  43113: "0x5425890298aed601595a70AB815c96711a31Bc65",
};

export const MESSENGER_ADDR: Record<number, `0x${string}`> = {
  1: "0x28b5a0e9C621a5BadaA536219b3e21E8f1d5cD8e",
  8453: "0x28b5a0e9C621a5BadaA536219b3e21E8f1d5cD8e",
  42161: "0x28b5a0e9C621a5BadaA536219b3e21E8f1d5cD8e",
  10: "0x28b5a0e9C621a5BadaA536219b3e21E8f1d5cD8e",
  137: "0x28b5a0e9C621a5BadaA536219b3e21E8f1d5cD8e",
  43114: "0x28b5a0e9C621a5BadaA536219b3e21E8f1d5cD8e",
  11155111: "0x28b5a0e9C621a5BadaA536219b3e21E8f1d5cD8e",
  84532: "0x28b5a0e9C621a5BadaA536219b3e21E8f1d5cD8e",
  421614: "0x28b5a0e9C621a5BadaA536219b3e21E8f1d5cD8e",
  11155420: "0x28b5a0e9C621a5BadaA536219b3e21E8f1d5cD8e",
  80002: "0x28b5a0e9C621a5BadaA536219b3e21E8f1d5cD8e",
  43113: "0x28b5a0e9C621a5BadaA536219b3e21E8f1d5cD8e",
};

export const IRIS_URL = "https://iris-api.circle.com/v1/attestations";
