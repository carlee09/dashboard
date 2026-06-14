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
      <div className="max-h-[34rem] overflow-auto">
        <table className="min-w-full divide-y divide-gray-200 text-sm">
          <thead className="sticky top-0 z-10 bg-slate-50 text-left text-xs uppercase tracking-wide text-gray-500">
            <tr>
              <th className="px-4 py-3">Name</th>
              <th className="px-4 py-3">Full name</th>
              <th className="px-4 py-3">Deployer</th>
              <th className="px-4 py-3">Oracle updater</th>
              <th className="px-4 py-3">Fee recipient</th>
              <th className="px-4 py-3 text-right">Assets</th>
              <th className="px-4 py-3">Streaming OI caps</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {dexes.map((dex, index) => {
              const id = getDexId(dex, String(index));
              const active = id === selectedDex;
              return (
                <tr key={id} className={active ? "bg-teal-50" : "hover:bg-slate-50"}>
                  <td className="px-4 py-3 font-medium text-gray-950">
                    <Link className="inline-flex items-center gap-2 text-teal-700 hover:text-teal-900" href={`/?dex=${encodeURIComponent(id)}`}>
                      <span className={active ? "h-2 w-2 rounded-full bg-teal-600" : "h-2 w-2 rounded-full bg-gray-300"} />
                      <span>{id}</span>
                    </Link>
                  </td>
                  <td className="px-4 py-3 text-gray-700">{dex.fullName ?? "N/A"}</td>
                  <td className="px-4 py-3 font-mono text-xs text-gray-700">{formatAddress(dex.deployer)}</td>
                  <td className="px-4 py-3 font-mono text-xs text-gray-700">{formatAddress(dex.oracleUpdater)}</td>
                  <td className="px-4 py-3 font-mono text-xs text-gray-700">{formatAddress(dex.feeRecipient)}</td>
                  <td className="px-4 py-3 text-right tabular-nums text-gray-700">{formatNumber(assetCounts[id] ?? 0)}</td>
                  <td className="max-w-md px-4 py-3 text-gray-600">{capSummary(dex)}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}
