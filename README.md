# Arc CCTP v2 Bridge

Bridge USDC to **Arc Mainnet** via Circle CCTP v2.

## Supported Chains

Ethereum, Base, Arbitrum, Optimism, Polygon, Avalanche → **Arc Mainnet**

## Quick Start

```bash
npm install
echo NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID=your_id > .env.local
npm run dev
```

## Architecture

```
Source Chain                    Circle IRIS                  Arc Mainnet
    │                              │                            │
    ├─ approve(USDC)               │                            │
    ├─ depositForBurn ────────────►│                            │
    │                              ├─ attestation ─────────────►│
    │                              │                            ├─ mint USDC
```

## Contract Addresses (CCTP v2)

| Chain     | Domain | TokenMessenger                                     |
|-----------|--------|----------------------------------------------------|
| Ethereum  | 0      | 0x28b5a0e9C621a5BadaA536219b3e21E8f1d5cD8e         |
| Base      | 6      | 0x28b5a0e9C621a5BadaA536219b3e21E8f1d5cD8e         |
| Arbitrum  | 3      | 0x28b5a0e9C621a5BadaA536219b3e21E8f1d5cD8e         |
| Optimism  | 2      | 0x28b5a0e9C621a5BadaA536219b3e21E8f1d5cD8e         |
| Polygon   | 7      | 0x28b5a0e9C621a5BadaA536219b3e21E8f1d5cD8e         |
| Avalanche | 1      | 0x28b5a0e9C621a5BadaA536219b3e21E8f1d5cD8e         |
| **Arc**   | **26** | Destination (mint via relayer)                     |

## Notes

- Arc Mainnet is in **preview** state
- Attestation may take 5-10 min
- USDC is native gas token on Arc
- IRIS API: `https://iris-api.circle.com/v1/attestations`
