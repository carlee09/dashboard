# Hyperliquid HIP-3 Monitor

Read-only Next.js dashboard for monitoring Hyperliquid HIP-3 DEX activity, deployer HYPE staking, and deploy auction status.

## Safety Scope

This app is intentionally read-only.

- No trading implementation
- No signing implementation
- No private key prompts
- No calls to Hyperliquid exchange endpoints
- Hyperliquid API calls are made server-side only

## Data Sources

The dashboard uses the Hyperliquid info endpoint:

```txt
POST https://api.hyperliquid.xyz/info
```

Implemented read payloads:

- `{ type: "perpDexs" }`
- `{ type: "metaAndAssetCtxs", dex }`
- `{ type: "perpsAtOpenInterestCap", dex }`
- `{ type: "perpDexLimits", dex }`
- `{ type: "perpDexStatus", dex }`
- `{ type: "perpDeployAuctionStatus" }`
- `{ type: "delegatorSummary", user }`
- `{ type: "delegations", user }`

The optional HyperEVM JSON-RPC endpoint is documented in `lib/hyperliquid.ts` for future read-only chain reads:

```txt
https://rpc.hyperliquid.xyz/evm
chainId: 999
```

It is not required by the current dashboard.

## Dashboard Categories

The dashboard is intentionally split into three top-level HIP-3 categories.

1. HIP-3 Exchange Information
   - DEX count, listed market count, total open interest when reported, and markets at or near OI cap.
   - DEX list with deployer, oracle updater, fee recipient, asset count, and streaming OI cap summary.
   - DEX detail with market table merged by `universe` and `assetCtxs` index, OI cap utilization, perps at cap, DEX limits, and DEX status.
2. HIP-3 HYPE Staking On-chain Information
   - Scope is limited to HIP-3 DEX deployer wallets discovered from `perpDexs`.
   - This is not a full network-wide HYPE staking wallet list.
   - Deployer staking summary.
   - HIP-3 500,000 HYPE requirement label.
   - Validator delegation rows and pending withdrawals.
3. HIP-3 Exchange Auction Progress
   - Readable deploy auction status fields.
   - Raw JSON viewer for debugging and validation.
   - Current auction status and historical deploy gas payments are separated into different tabs.
   - Historical payment rows come from HIP-3 deployer `userNonFundingLedgerUpdates` entries where `delta.type` is `deployGasAuction`; they should not be interpreted as the live auction status.

## Run Locally

Install dependencies:

```bash
npm install
```

Start the dev server:

```bash
npm run dev
```

Open:

```txt
http://localhost:3000
```

Build:

```bash
npm run build
```

## Deploy To Vercel

Recommended deployment target:

- Runtime: Node.js 20 or newer
- Framework preset: Next.js
- Build command: `npm run build`
- Install command: `npm install`
- Output directory: leave Vercel default for Next.js

No private keys, wallets, signing services, or exchange API credentials are needed. The dashboard only needs outbound HTTPS access from Vercel serverless functions to:

- `https://api.hyperliquid.xyz/info`
- Optional future read-only HyperEVM RPC reads: `https://rpc.hyperliquid.xyz/evm`

If Vercel deploys from GitHub, connect the GitHub repository to a Vercel project. No environment variables are required for the current implementation.
