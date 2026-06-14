import type { AssetCtx, PerpDex, UniverseAsset } from "@/lib/hyperliquid";
import { formatNumber, formatPercent, formatUsd, toNumber } from "@/lib/format";
import RawJson from "./RawJson";

type DexDetailProps = {
  dexId: string;
  dex?: PerpDex;
  universe: UniverseAsset[];
  assetCtxs: AssetCtx[];
  perpsAtOpenInterestCap: unknown[];
  limits: unknown;
  status: unknown;
  error?: string;
};

function capForAsset(dex: PerpDex | undefined, index: number, asset: UniverseAsset) {
  const caps = dex?.assetToStreamingOiCap;
  if (!caps) return null;
  const name = asset.name ?? asset.coin ?? String(index);
  return caps[name] ?? caps[String(index)] ?? null;
}

function utilizationTone(utilization: number | null) {
  if (utilization === null) return "bg-gray-100 text-gray-600";
  if (utilization >= 0.9) return "bg-red-100 text-red-800";
  if (utilization >= 0.75) return "bg-amber-100 text-amber-800";
  return "bg-teal-100 text-teal-800";
}

export default function DexDetail({
  dexId,
  dex,
  universe,
  assetCtxs,
  perpsAtOpenInterestCap,
  limits,
  status,
  error
}: DexDetailProps) {
  if (error) {
    return (
      <section className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-800 shadow-sm">
        Failed to load DEX detail for {dexId}: {error}
      </section>
    );
  }

  return (
    <section id="markets" className="space-y-4">
      <div className="rounded-lg border border-white/80 bg-white/95 shadow-sm ring-1 ring-gray-950/5">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-200 px-5 py-4">
          <div>
            <h2 className="text-lg font-semibold text-gray-950">Market Detail</h2>
            <p className="mt-1 text-sm text-gray-500">
              {dexId} markets merged from universe metadata and asset contexts by index.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <span className="rounded-full bg-gray-100 px-3 py-1 text-xs font-medium text-gray-700">
              {formatNumber(universe.length)} markets
            </span>
            <span
              className={
                perpsAtOpenInterestCap.length > 0
                  ? "rounded-full bg-amber-100 px-3 py-1 text-xs font-medium text-amber-800"
                  : "rounded-full bg-teal-100 px-3 py-1 text-xs font-medium text-teal-800"
              }
            >
              {formatNumber(perpsAtOpenInterestCap.length)} at OI cap
            </span>
          </div>
        </div>
        <div className="grid gap-3 border-b border-gray-200 bg-slate-50 px-5 py-4 md:grid-cols-3">
          <div className="rounded-lg border border-gray-200 bg-white p-3">
            <p className="text-xs font-medium text-gray-500">Selected DEX</p>
            <p className="mt-1 truncate font-semibold text-gray-950">{dexId}</p>
          </div>
          <div className="rounded-lg border border-gray-200 bg-white p-3">
            <p className="text-xs font-medium text-gray-500">Markets loaded</p>
            <p className="mt-1 font-semibold tabular-nums text-gray-950">{formatNumber(universe.length)}</p>
          </div>
          <div className="rounded-lg border border-gray-200 bg-white p-3">
            <p className="text-xs font-medium text-gray-500">OI cap alerts</p>
            <p className="mt-1 font-semibold tabular-nums text-gray-950">{formatNumber(perpsAtOpenInterestCap.length)}</p>
          </div>
        </div>
        <div className="border-b border-gray-200 bg-white px-5 py-3 text-xs text-gray-500">
          Price, risk, and liquidity columns are grouped. The coin column stays fixed while horizontally scrolling.
        </div>
        <div className="max-h-[38rem] overflow-auto">
          <table className="min-w-[68rem] divide-y divide-gray-200 text-sm">
            <thead className="sticky top-0 z-10 bg-slate-50 text-left text-xs uppercase tracking-wide text-gray-500">
              <tr>
                <th className="sticky left-0 z-20 w-[12rem] bg-slate-50 px-5 py-3">Market</th>
                <th className="bg-blue-50/70 px-4 py-3 text-right">Mark</th>
                <th className="bg-blue-50/70 px-4 py-3 text-right">Oracle</th>
                <th className="bg-violet-50/70 px-4 py-3 text-right">Funding</th>
                <th className="bg-violet-50/70 px-4 py-3 text-right">Max lev</th>
                <th className="bg-emerald-50/70 px-4 py-3 text-right">Open interest</th>
                <th className="bg-emerald-50/70 px-4 py-3 text-right">Day volume</th>
                <th className="bg-amber-50/80 px-4 py-3 text-right">OI cap use</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {universe.map((asset, index) => {
                const ctx = assetCtxs[index] ?? {};
                const cap = capForAsset(dex, index, asset);
                const capNumber = toNumber(cap);
                const oiNumber = toNumber(ctx.openInterest);
                const utilization = capNumber && oiNumber !== null ? oiNumber / capNumber : null;

                return (
                  <tr key={`${asset.name ?? asset.coin ?? index}`} className="hover:bg-slate-50">
                    <td className="sticky left-0 z-10 bg-white px-5 py-3 font-semibold text-gray-950 group-hover:bg-slate-50">
                      {asset.name ?? asset.coin ?? `#${index}`}
                    </td>
                    <td className="px-4 py-3 text-right tabular-nums text-gray-700">{formatUsd(ctx.markPx)}</td>
                    <td className="px-4 py-3 text-right tabular-nums text-gray-700">{formatUsd(ctx.oraclePx)}</td>
                    <td className="px-4 py-3 text-right tabular-nums text-gray-700">{formatPercent(ctx.funding)}</td>
                    <td className="px-4 py-3 text-right tabular-nums text-gray-700">{formatNumber(asset.maxLeverage)}</td>
                    <td className="px-4 py-3 text-right tabular-nums text-gray-700">{formatNumber(ctx.openInterest)}</td>
                    <td className="px-4 py-3 text-right tabular-nums text-gray-700">{formatUsd(ctx.dayNtlVlm)}</td>
                    <td className="px-4 py-3 text-right">
                      <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold tabular-nums ${utilizationTone(utilization)}`}>
                        {utilization === null ? "N/A" : formatPercent(utilization)}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <div className="rounded-lg border border-white/80 bg-white/95 p-4 shadow-sm ring-1 ring-gray-950/5">
          <h3 className="mb-3 font-semibold text-gray-950">Perps At OI Cap</h3>
          <RawJson data={perpsAtOpenInterestCap} />
        </div>
        <div className="rounded-lg border border-white/80 bg-white/95 p-4 shadow-sm ring-1 ring-gray-950/5">
          <h3 className="mb-3 font-semibold text-gray-950">DEX Limits</h3>
          <RawJson data={limits} />
        </div>
        <div className="rounded-lg border border-white/80 bg-white/95 p-4 shadow-sm ring-1 ring-gray-950/5">
          <h3 className="mb-3 font-semibold text-gray-950">DEX Status</h3>
          <RawJson data={status} />
        </div>
      </div>
    </section>
  );
}
