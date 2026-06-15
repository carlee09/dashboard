import Link from "next/link";
import type { PerpDex } from "@/lib/hyperliquid";
import { formatAddress, formatNumber, getDexId } from "@/lib/format";

type DexListTableProps = {
  dexes: PerpDex[];
  assetCounts: Record<string, number>;
  selectedDex?: string;
};

function capSummary(dex: PerpDex) {
  const caps = dex.assetToStreamingOiCap;
  if (!caps || Object.keys(caps).length === 0) return "No caps reported";
  const entries = Object.entries(caps);
  const preview = entries
    .slice(0, 3)
    .map(([asset, cap]) => `${asset}: ${formatNumber(cap)}`)
    .join(", ");
  return entries.length > 3 ? `${preview}, +${entries.length - 3} more` : preview;
}

function RoleLine({ label, value }: { label: string; value: unknown }) {
  return (
    <div className="grid grid-cols-[5.5rem_1fr] gap-2">
      <span className="text-xs font-medium text-gray-500">{label}</span>
      <span className="truncate font-mono text-xs text-gray-700" title={String(value ?? "N/A")}>
        {formatAddress(value)}
      </span>
    </div>
  );
}

export default function DexListTable({ dexes, assetCounts, selectedDex }: DexListTableProps) {
  return (
    <section id="dexs" className="rounded-lg border border-white/80 bg-white/95 shadow-sm ring-1 ring-gray-950/5">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-200 px-5 py-4">
        <div>
          <h2 className="text-lg font-semibold text-gray-950">HIP-3 DEX Directory</h2>
          <p className="mt-1 text-sm text-gray-500">Select a venue to inspect markets, caps, limits, and status.</p>
        </div>
        <span className="rounded-full bg-gray-100 px-3 py-1 text-xs font-medium text-gray-700">
          {formatNumber(dexes.length)} venues
        </span>
      </div>
      <div className="border-b border-gray-200 bg-slate-50 px-5 py-3 text-xs text-gray-500">
        DEX rows are grouped by identity, operational addresses, market count, and OI cap configuration.
      </div>
      <div className="max-h-[34rem] overflow-auto">
        <table className="min-w-[58rem] divide-y divide-gray-200 text-sm">
          <thead className="sticky top-0 z-10 bg-slate-50 text-left text-xs uppercase tracking-wide text-gray-500">
            <tr>
              <th className="w-[22rem] px-5 py-3">DEX identity</th>
              <th className="w-[22rem] px-5 py-3">Operational addresses</th>
              <th className="w-[8rem] px-5 py-3 text-right">Markets</th>
              <th className="px-5 py-3">OI cap summary</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {dexes.map((dex, index) => {
              const id = getDexId(dex, String(index));
              const active = id === selectedDex;
              return (
                <tr key={id} className={active ? "bg-teal-50/80" : "hover:bg-slate-50"}>
                  <td className="px-5 py-4 align-top">
                    <Link className="inline-flex items-center gap-2 font-semibold text-teal-700 hover:text-teal-900" href={`/?tab=exchange&dex=${encodeURIComponent(id)}#markets`}>
                      <span className={active ? "h-2 w-2 rounded-full bg-teal-600" : "h-2 w-2 rounded-full bg-gray-300"} />
                      <span>{id}</span>
                    </Link>
                    <p className="mt-1 line-clamp-2 text-sm text-gray-600">{dex.fullName ?? "No full name reported"}</p>
                    <div className="mt-3 flex flex-wrap items-center gap-2">
                      {active ? (
                        <span className="inline-flex rounded-full bg-teal-600 px-2.5 py-1 text-xs font-medium text-white">
                          Selected
                        </span>
                      ) : null}
                      <Link
                        className="inline-flex rounded-lg border border-teal-200 bg-white px-2.5 py-1 text-xs font-medium text-teal-700 hover:bg-teal-50"
                        href={`/?tab=exchange&dex=${encodeURIComponent(id)}#markets`}
                      >
                        View markets
                      </Link>
                    </div>
                  </td>
                  <td className="space-y-2 px-5 py-4 align-top">
                    <RoleLine label="Deployer" value={dex.deployer} />
                    <RoleLine label="Oracle" value={dex.oracleUpdater} />
                    <RoleLine label="Fee recipient" value={dex.feeRecipient} />
                  </td>
                  <td className="px-5 py-4 text-right align-top">
                    <span className="text-xl font-semibold tabular-nums text-gray-950">{formatNumber(assetCounts[id] ?? 0)}</span>
                    <p className="mt-1 text-xs text-gray-500">assets</p>
                  </td>
                  <td className="px-5 py-4 align-top text-gray-600">
                    <div className="rounded-lg border border-gray-200 bg-white px-3 py-2 text-xs leading-5">
                      {capSummary(dex)}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}
