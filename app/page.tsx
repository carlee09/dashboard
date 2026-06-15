import Link from "next/link";
import AuctionHistoryTable, { type AuctionHistoryRow } from "@/components/AuctionHistoryTable";
import AuctionStatusCard from "@/components/AuctionStatusCard";
import DexDetail from "@/components/DexDetail";
import DexListTable from "@/components/DexListTable";
import OverviewCards from "@/components/OverviewCards";
import StakingComplianceTable, { type StakingRow } from "@/components/StakingComplianceTable";
import {
  getDelegations,
  getDelegatorSummary,
  getDexMetaAndAssetCtxs,
  getPerpDeployAuctionStatus,
  getPerpDexLimits,
  getPerpDexs,
  getPerpDexStatus,
  getPerpsAtOpenInterestCap,
  getUserNonFundingLedgerUpdates,
  type AssetCtx,
  type LedgerUpdate,
  type PerpDex,
  type UniverseAsset
} from "@/lib/hyperliquid";
import { getDexId, toNumber } from "@/lib/format";

export const dynamic = "force-dynamic";

type SearchParams = { dex?: string; tab?: string; auctionTab?: string };
type MainTab = "exchange" | "staking" | "auction";
type AuctionTab = "current" | "history";

const AUCTION_HISTORY_START_TIME = Date.UTC(2025, 0, 1);

type DexData = {
  dex: PerpDex;
  id: string;
  universe: UniverseAsset[];
  assetCtxs: AssetCtx[];
  perpsAtOpenInterestCap: unknown[];
  limits: unknown;
  status: unknown;
  error?: string;
};

function CategoryHeader({
  eyebrow,
  title,
  description,
  tone = "teal"
}: {
  eyebrow: string;
  title: string;
  description: string;
  tone?: "teal" | "indigo" | "amber";
}) {
  const toneClass = {
    teal: "border-teal-500 bg-teal-600 text-white",
    indigo: "border-indigo-500 bg-indigo-600 text-white",
    amber: "border-amber-500 bg-amber-500 text-gray-950"
  }[tone];

  return (
    <div className="mb-5 flex flex-col gap-4 rounded-lg border border-white/80 bg-white/80 p-4 shadow-sm md:flex-row md:items-start">
      <div className={`inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-lg border text-sm font-bold ${toneClass}`}>
        {eyebrow}
      </div>
      <div>
        <h2 className="text-2xl font-semibold tracking-tight text-gray-950">{title}</h2>
        <p className="mt-2 max-w-4xl text-sm leading-6 text-gray-600">{description}</p>
      </div>
    </div>
  );
}

async function loadDexData(dex: PerpDex, index: number): Promise<DexData> {
  const id = getDexId(dex, String(index));
  try {
    const [metaAndCtxs, perpsAtOpenInterestCap, limits, status] = await Promise.all([
      getDexMetaAndAssetCtxs(id),
      getPerpsAtOpenInterestCap(id),
      getPerpDexLimits(id),
      getPerpDexStatus(id)
    ]);

    return {
      dex,
      id,
      universe: metaAndCtxs[0]?.universe ?? [],
      assetCtxs: metaAndCtxs[1] ?? [],
      perpsAtOpenInterestCap: Array.isArray(perpsAtOpenInterestCap) ? perpsAtOpenInterestCap : [],
      limits,
      status
    };
  } catch (error) {
    return {
      dex,
      id,
      universe: [],
      assetCtxs: [],
      perpsAtOpenInterestCap: [],
      limits: null,
      status: null,
      error: error instanceof Error ? error.message : "Unknown error"
    };
  }
}

async function loadStakingRows(dexes: PerpDex[]): Promise<StakingRow[]> {
  const deployers = Array.from(
    new Set(dexes.map((dex) => dex.deployer).filter((deployer): deployer is string => Boolean(deployer)))
  );

  return Promise.all(
    deployers.map(async (deployer) => {
      try {
        const [summary, delegations] = await Promise.all([getDelegatorSummary(deployer), getDelegations(deployer)]);
        return { deployer, summary, delegations };
      } catch (error) {
        return {
          deployer,
          error: error instanceof Error ? error.message : "Unknown staking read error"
        };
      }
    })
  );
}

function deployerMap(dexes: PerpDex[]) {
  const map = new Map<string, string[]>();
  for (const dex of dexes) {
    if (!dex.deployer) continue;
    const names = map.get(dex.deployer) ?? [];
    names.push(getDexId(dex, "Unknown DEX"));
    map.set(dex.deployer, names);
  }
  return map;
}

async function loadAuctionHistoryRows(dexes: PerpDex[]): Promise<AuctionHistoryRow[]> {
  const map = deployerMap(dexes);

  return Promise.all(
    Array.from(map.entries()).map(async ([deployer, dexNames]) => {
      try {
        const ledger = await getUserNonFundingLedgerUpdates(deployer, AUCTION_HISTORY_START_TIME);
        const payments = ledger
          .filter((update): update is LedgerUpdate => update?.delta?.type === "deployGasAuction")
          .sort((a, b) => (b.time ?? 0) - (a.time ?? 0));
        return { deployer, dexNames, payments };
      } catch (error) {
        return {
          deployer,
          dexNames,
          payments: [],
          error: error instanceof Error ? error.message : "Unknown ledger read error"
        };
      }
    })
  );
}

function tabClass(active: boolean, tone: "teal" | "indigo" | "amber" = "teal") {
  const activeClass = {
    teal: "border-teal-500 bg-teal-600 text-white",
    indigo: "border-indigo-500 bg-indigo-600 text-white",
    amber: "border-amber-500 bg-amber-500 text-gray-950"
  }[tone];

  return active
    ? `rounded-lg border px-4 py-3 text-sm font-semibold shadow-sm ${activeClass}`
    : "rounded-lg border border-gray-200 bg-slate-50 px-4 py-3 text-sm font-medium text-gray-800 hover:border-teal-300 hover:bg-teal-50";
}

export default async function Home({ searchParams }: { searchParams: SearchParams }) {
  const activeTab: MainTab =
    searchParams.tab === "staking" || searchParams.tab === "auction" ? searchParams.tab : "exchange";
  const activeAuctionTab: AuctionTab = searchParams.auctionTab === "history" ? "history" : "current";

  let dexes: PerpDex[] = [];
  let dexLoadError: string | undefined;
  try {
    const result = await getPerpDexs();
    dexes = result.filter((dex): dex is PerpDex => Boolean(dex) && typeof dex === "object");
  } catch (error) {
    dexLoadError = error instanceof Error ? error.message : "Unknown perpDexs error";
  }

  const [dexData, stakingRows, auctionHistoryRows, auctionResult] = await Promise.all([
    Promise.all(dexes.map(loadDexData)),
    loadStakingRows(dexes),
    activeTab === "auction" && activeAuctionTab === "history" ? loadAuctionHistoryRows(dexes) : Promise.resolve([]),
    getPerpDeployAuctionStatus()
      .then((status) => ({ status }))
      .catch((error) => ({
        error: error instanceof Error ? error.message : "Unknown auction status error"
      }))
  ]);

  const selectedDex = searchParams.dex ?? dexData[0]?.id;
  const selectedDexData = dexData.find((item) => item.id === selectedDex) ?? dexData[0];
  const assetCounts = Object.fromEntries(dexData.map((item) => [item.id, item.universe.length]));
  const marketCount = dexData.reduce((total, item) => total + item.universe.length, 0);
  const totalOpenInterestValues = dexData.flatMap((item) =>
    item.assetCtxs.map((ctx) => toNumber(ctx.openInterest)).filter((value): value is number => value !== null)
  );
  const totalOpenInterest =
    totalOpenInterestValues.length === 0 ? null : totalOpenInterestValues.reduce((total, value) => total + value, 0);
  const marketsNearOiCap = dexData.reduce((total, item) => total + item.perpsAtOpenInterestCap.length, 0);

  return (
    <main className="mx-auto max-w-7xl space-y-8 px-4 py-8">
      <header className="rounded-lg border border-white/80 bg-white/90 p-5 shadow-sm ring-1 ring-gray-950/5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.24em] text-teal-700">Read-only HIP-3 intelligence</p>
            <h1 className="mt-3 text-3xl font-semibold tracking-tight text-gray-950 md:text-4xl">
              Hyperliquid HIP-3 Monitor
            </h1>
            <p className="mt-3 max-w-3xl text-sm leading-6 text-gray-600">
              HIP-3 information is separated into three monitoring categories: exchange operations, HYPE staking
              requirement status, and deploy auction progress. The app never trades, signs messages, asks for private
              keys, or calls exchange endpoints.
            </p>
          </div>
          <Link className="rounded-lg bg-teal-700 px-4 py-2 text-sm font-medium text-white hover:bg-teal-800" href={`/?tab=${activeTab}`}>
            Refresh
          </Link>
        </div>

        <nav className="mt-5 grid gap-3 md:grid-cols-3">
          <Link className={tabClass(activeTab === "exchange", "teal")} href="/?tab=exchange">
            1. HIP-3 exchange info
          </Link>
          <Link className={tabClass(activeTab === "staking", "indigo")} href="/?tab=staking">
            2. HYPE staking info
          </Link>
          <Link className={tabClass(activeTab === "auction", "amber")} href="/?tab=auction&auctionTab=current">
            3. Auction progress
          </Link>
        </nav>
      </header>

      {dexLoadError ? (
        <section className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-800">
          Failed to load HIP-3 DEX list: {dexLoadError}
        </section>
      ) : null}

      {activeTab === "exchange" ? (
      <section id="exchange-info" className="scroll-mt-6 rounded-xl border border-teal-200/70 bg-teal-50/40 p-4 md:p-5">
        <CategoryHeader
          eyebrow="01"
          title="HIP-3 Exchange Information"
          description="HIP-3 DEX count, listed markets, open interest, OI cap monitoring, DEX metadata, market contexts, DEX limits, and DEX status."
          tone="teal"
        />
        <div className="space-y-5">
          <OverviewCards
            dexCount={dexes.length}
            marketCount={marketCount}
            totalOpenInterest={totalOpenInterest}
            marketsNearOiCap={marketsNearOiCap}
          />

          <DexListTable dexes={dexes} assetCounts={assetCounts} selectedDex={selectedDex} />

          {selectedDexData ? (
            <DexDetail
              dexId={selectedDexData.id}
              dex={selectedDexData.dex}
              universe={selectedDexData.universe}
              assetCtxs={selectedDexData.assetCtxs}
              perpsAtOpenInterestCap={selectedDexData.perpsAtOpenInterestCap}
              limits={selectedDexData.limits}
              status={selectedDexData.status}
              error={selectedDexData.error}
            />
          ) : (
            <section className="rounded-lg border border-gray-200 bg-white p-4 text-sm text-gray-500 shadow-sm">
              No DEX detail is available.
            </section>
          )}
        </div>
      </section>
      ) : null}

      {activeTab === "staking" ? (
      <section id="staking-info" className="scroll-mt-6 rounded-xl border border-indigo-200/70 bg-indigo-50/40 p-4 md:p-5">
        <CategoryHeader
          eyebrow="02"
          title="HIP-3 HYPE Staking On-chain Information"
          description="HIP-3 DEX deployer wallets only: delegator summaries, validator delegations, pending withdrawals, and the 500,000 HYPE requirement check. This is not a full network-wide HYPE staker list."
          tone="indigo"
        />
        <StakingComplianceTable rows={stakingRows} />
      </section>
      ) : null}

      {activeTab === "auction" ? (
      <section id="auction-info" className="scroll-mt-6 rounded-xl border border-amber-200/70 bg-amber-50/40 p-4 md:p-5">
        <CategoryHeader
          eyebrow="03"
          title="HIP-3 Exchange Auction Progress"
          description="Deploy auction status for HIP-3 exchange creation, shown as readable fields with raw JSON for debugging and validation."
          tone="amber"
        />

        <div className="mb-5 grid gap-3 md:grid-cols-2">
          <Link
            className={tabClass(activeAuctionTab === "current", "amber")}
            href="/?tab=auction&auctionTab=current"
          >
            Current auction status
          </Link>
          <Link
            className={tabClass(activeAuctionTab === "history", "amber")}
            href="/?tab=auction&auctionTab=history"
          >
            Historical deploy gas payments
          </Link>
        </div>

        {activeAuctionTab === "current" ? (
          <AuctionStatusCard
            status={"status" in auctionResult ? auctionResult.status : undefined}
            error={"error" in auctionResult ? auctionResult.error : undefined}
          />
        ) : (
          <AuctionHistoryTable rows={auctionHistoryRows} />
        )}
      </section>
      ) : null}
    </main>
  );
}
