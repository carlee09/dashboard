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
        <div className="max-h-[38rem] overflow-auto">
          <table className="min-w-full divide-y divide-gray-200 text-sm">
            <thead className="sticky top-0 z-10 bg-slate-50 text-left text-xs uppercase tracking-wide text-gray-500">
              <tr>
                <th className="px-4 py-3">Coin</th>
                <th className="px-4 py-3 text-right">Mark</th>
                <th className="px-4 py-3 text-right">Oracle</th>
                <th className="px-4 py-3 text-right">Funding</th>
                <th className="px-4 py-3 text-right">Open interest</th>
                <th className="px-4 py-3 text-right">Day volume</th>
                <th className="px-4 py-3 text-right">Max lev</th>
                <th className="px-4 py-3 text-right">OI cap use</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {universe.map((asset, index) => {
                const ctx = assetCtxs[index] ?? {};
                const cap = capForAsset(dex, index, asset);
                const capNumber = toNumber(cap);
                const oiNumber = toNumber(ctx.openInterest);
                const utilization = capNumber && oiNumber !== null ? oiNumber / capNumber : null;
                const capTone =
                  utilization === null
                    ? "text-gray-500"
                    : utilization >= 0.9
                      ? "text-red-700"
                      : utilization >= 0.75
                        ? "text-amber-700"
                        : "text-teal-700";

                return (
                  <tr key={`${asset.name ?? asset.coin ?? index}`} className="hover:bg-slate-50">
                    <td className="px-4 py-3 font-medium text-gray-950">{asset.name ?? asset.coin ?? `#${index}`}</td>
                    <td className="px-4 py-3 text-right tabular-nums text-gray-700">{formatUsd(ctx.markPx)}</td>
                    <td className="px-4 py-3 text-right tabular-nums text-gray-700">{formatUsd(ctx.oraclePx)}</td>
                    <td className="px-4 py-3 text-right tabular-nums text-gray-700">{formatPercent(ctx.funding)}</td>
                    <td className="px-4 py-3 text-right tabular-nums text-gray-700">{formatNumber(ctx.openInterest)}</td>
                    <td className="px-4 py-3 text-right tabular-nums text-gray-700">{formatUsd(ctx.dayNtlVlm)}</td>
                    <td className="px-4 py-3 text-right tabular-nums text-gray-700">{formatNumber(asset.maxLeverage)}</td>
                    <td className={`px-4 py-3 text-right font-medium tabular-nums ${capTone}`}>
                      {utilization === null ? "N/A" : formatPercent(utilization)}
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
