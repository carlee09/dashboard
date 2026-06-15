import "server-only";

const INFO_URL = "https://api.hyperliquid.xyz/info";
export const HYPEREVM_RPC_URL = "https://rpc.hyperliquid.xyz/evm";
export const HYPEREVM_CHAIN_ID = 999;

export type JsonValue =
  | string
  | number
  | boolean
  | null
  | JsonValue[]
  | { [key: string]: JsonValue };

export type PerpDex = {
  name?: string;
  dex?: string;
  fullName?: string;
  deployer?: string;
  oracleUpdater?: string;
  feeRecipient?: string;
  assetToStreamingOiCap?: Record<string, string | number>;
  [key: string]: unknown;
};

export type UniverseAsset = {
  name?: string;
  coin?: string;
  maxLeverage?: number;
  [key: string]: unknown;
};

export type AssetCtx = {
  markPx?: string;
  oraclePx?: string;
  funding?: string;
  openInterest?: string;
  dayNtlVlm?: string;
  [key: string]: unknown;
};

export type MetaAndAssetCtxs = [
  {
    universe?: UniverseAsset[];
    [key: string]: unknown;
  },
  AssetCtx[]
];

export type DelegatorSummary = {
  delegated?: string;
  undelegated?: string;
  totalPendingWithdrawal?: string;
  pendingWithdrawals?: unknown[];
  [key: string]: unknown;
};

export type Delegation = {
  validator?: string;
  amount?: string;
  lockedUntilTimestamp?: number;
  [key: string]: unknown;
};

export type LedgerUpdate = {
  time?: number;
  hash?: string;
  delta?: {
    type?: string;
    token?: string;
    amount?: string;
    [key: string]: unknown;
  };
  [key: string]: unknown;
};

async function infoPost<T>(payload: Record<string, unknown>): Promise<T> {
  const response = await fetch(INFO_URL, {
    method: "POST",
    headers: {
      "content-type": "application/json"
    },
    body: JSON.stringify(payload),
    cache: "no-store"
  });

  if (!response.ok) {
    const body = await response.text();
    throw new Error(`Hyperliquid info request failed (${response.status}): ${body}`);
  }

  return (await response.json()) as T;
}

export function getPerpDexs() {
  return infoPost<PerpDex[]>({ type: "perpDexs" });
}

export function getDexMetaAndAssetCtxs(dex: string) {
  return infoPost<MetaAndAssetCtxs>({ type: "metaAndAssetCtxs", dex });
}

export function getPerpsAtOpenInterestCap(dex: string) {
  return infoPost<unknown[]>({ type: "perpsAtOpenInterestCap", dex });
}

export function getPerpDexLimits(dex: string) {
  return infoPost<Record<string, unknown>>({ type: "perpDexLimits", dex });
}

export function getPerpDexStatus(dex: string) {
  return infoPost<Record<string, unknown>>({ type: "perpDexStatus", dex });
}

export function getPerpDeployAuctionStatus() {
  return infoPost<Record<string, unknown>>({ type: "perpDeployAuctionStatus" });
}

export function getDelegatorSummary(user: string) {
  return infoPost<DelegatorSummary>({ type: "delegatorSummary", user });
}

export function getDelegations(user: string) {
  return infoPost<Delegation[]>({ type: "delegations", user });
}

export function getUserNonFundingLedgerUpdates(user: string, startTime: number, endTime?: number) {
  return infoPost<LedgerUpdate[]>({
    type: "userNonFundingLedgerUpdates",
    user,
    startTime,
    ...(endTime === undefined ? {} : { endTime })
  });
}
