import type { Delegation, DelegatorSummary } from "@/lib/hyperliquid";
import { formatAddress, formatNumber, toNumber } from "@/lib/format";

const HIP3_REQUIRED_HYPE = 500000;

export type StakingRow = {
  deployer: string;
  summary?: DelegatorSummary;
  delegations?: Delegation[];
  error?: string;
};

function pendingWithdrawalAmount(summary?: DelegatorSummary) {
  if (!summary) return null;
  if (summary.totalPendingWithdrawal !== undefined) return summary.totalPendingWithdrawal;
  const pending = summary.pendingWithdrawals;
  if (!Array.isArray(pending)) return null;

  return pending.reduce<number>((total, withdrawal) => {
    if (typeof withdrawal === "object" && withdrawal !== null && "amount" in withdrawal) {
      return total + (toNumber((withdrawal as { amount: unknown }).amount) ?? 0);
    }
    return total;
  }, 0);
}

export default function StakingComplianceTable({ rows }: { rows: StakingRow[] }) {
  const compliantDeployers = rows.filter((row) => {
    const delegated = toNumber(row.summary?.delegated);
    return delegated !== null && delegated >= HIP3_REQUIRED_HYPE;
  }).length;

  return (
    <section id="staking" className="rounded-lg border border-white/80 bg-white/95 shadow-sm ring-1 ring-gray-950/5">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-200 px-5 py-4">
        <div>
          <h2 className="text-lg font-semibold text-gray-950">HYPE Staking Compliance</h2>
          <p className="mt-1 text-sm text-gray-500">
            Scope: HIP-3 DEX deployer wallets only. This section does not enumerate every HYPE staking wallet on
            HyperCore, and wallet counts should not be interpreted as DEX counts.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <span className="rounded-full bg-indigo-100 px-3 py-1 text-xs font-medium text-indigo-800">
            HIP-3 deployers only
          </span>
          <span className="rounded-full bg-gray-100 px-3 py-1 text-xs font-medium text-gray-700">
            {formatNumber(rows.length)} unique deployers
          </span>
          <span className="rounded-full bg-teal-100 px-3 py-1 text-xs font-medium text-teal-800">
            {formatNumber(compliantDeployers)} meet requirement
          </span>
        </div>
      </div>
      <div className="grid gap-3 border-b border-gray-200 bg-slate-50 px-5 py-4 md:grid-cols-3">
        <div className="rounded-lg border border-gray-200 bg-white p-3">
          <p className="text-xs font-medium text-gray-500">Data scope</p>
          <p className="mt-1 text-sm font-semibold text-gray-950">HIP-3 DEX deployer wallets only</p>
        </div>
        <div className="rounded-lg border border-gray-200 bg-white p-3">
          <p className="text-xs font-medium text-gray-500">Compliance check</p>
          <p className="mt-1 text-sm font-semibold text-gray-950">500,000 delegated HYPE</p>
        </div>
        <div className="rounded-lg border border-gray-200 bg-white p-3">
          <p className="text-xs font-medium text-gray-500">Not included</p>
          <p className="mt-1 text-sm font-semibold text-gray-950">Full network-wide staker list</p>
        </div>
      </div>
      <div className="divide-y divide-gray-200">
        {rows.length === 0 ? (
          <p className="px-5 py-6 text-sm text-gray-500">No deployer addresses were reported by perpDexs.</p>
        ) : (
          rows.map((row) => {
            const delegated = toNumber(row.summary?.delegated);
            const meetsRequirement = delegated !== null && delegated >= HIP3_REQUIRED_HYPE;
            const progress = delegated === null ? 0 : Math.min((delegated / HIP3_REQUIRED_HYPE) * 100, 100);
            return (
              <div key={row.deployer} className="p-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h3 className="font-mono text-sm font-semibold text-gray-950">{formatAddress(row.deployer)}</h3>
                    <p className="mt-1 break-all text-xs text-gray-500">{row.deployer}</p>
                  </div>
                  <span
                    className={
                      meetsRequirement
                        ? "rounded-full bg-teal-100 px-3 py-1 text-xs font-medium text-teal-800"
                        : "rounded-full bg-amber-100 px-3 py-1 text-xs font-medium text-amber-800"
                    }
                  >
                    {meetsRequirement ? "Meets HIP-3 requirement" : "Below requirement"}
                  </span>
                </div>

                {row.error ? (
                  <p className="mt-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-800">{row.error}</p>
                ) : (
                  <>
                    <div className="mt-4">
                      <div className="mb-2 flex items-center justify-between text-xs text-gray-500">
                        <span>Requirement progress</span>
                        <span>{formatNumber(delegated)} / 500,000 HYPE</span>
                      </div>
                      <div className="h-2 rounded-full bg-gray-100">
                        <div
                          className={meetsRequirement ? "h-2 rounded-full bg-teal-500" : "h-2 rounded-full bg-amber-500"}
                          style={{ width: `${progress}%` }}
                        />
                      </div>
                    </div>

                    <div className="mt-4 grid gap-3 md:grid-cols-3">
                      <div className="rounded-lg border border-gray-200 bg-slate-50 p-3">
                        <p className="text-xs text-gray-500">Delegated HYPE</p>
                        <p className="mt-1 font-semibold text-gray-950">{formatNumber(row.summary?.delegated)}</p>
                      </div>
                      <div className="rounded-lg border border-gray-200 bg-slate-50 p-3">
                        <p className="text-xs text-gray-500">Undelegated HYPE</p>
                        <p className="mt-1 font-semibold text-gray-950">{formatNumber(row.summary?.undelegated)}</p>
                      </div>
                      <div className="rounded-lg border border-gray-200 bg-slate-50 p-3">
                        <p className="text-xs text-gray-500">Pending withdrawals</p>
                        <p className="mt-1 font-semibold text-gray-950">{formatNumber(pendingWithdrawalAmount(row.summary))}</p>
                      </div>
                    </div>

                    <div className="mt-4 overflow-x-auto rounded-lg border border-gray-200">
                      <table className="min-w-full divide-y divide-gray-200 text-sm">
                        <thead className="bg-slate-50 text-left text-xs uppercase tracking-wide text-gray-500">
                          <tr>
                            <th className="px-3 py-2">Validator</th>
                            <th className="px-3 py-2 text-right">Amount</th>
                            <th className="px-3 py-2 text-right">Locked until</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100 bg-white">
                          {(row.delegations ?? []).length === 0 ? (
                            <tr>
                              <td className="px-3 py-3 text-gray-500" colSpan={3}>
                                No validator delegations reported.
                              </td>
                            </tr>
                          ) : (
                            row.delegations?.map((delegation, index) => (
                              <tr key={`${delegation.validator ?? index}`} className="hover:bg-slate-50">
                                <td className="px-3 py-2 font-mono text-xs text-gray-700">{delegation.validator ?? "N/A"}</td>
                                <td className="px-3 py-2 text-right tabular-nums text-gray-700">{formatNumber(delegation.amount)}</td>
                                <td className="px-3 py-2 text-right tabular-nums text-gray-700">
                                  {delegation.lockedUntilTimestamp
                                    ? new Date(delegation.lockedUntilTimestamp).toLocaleString("en-US")
                                    : "N/A"}
                                </td>
                              </tr>
                            ))
                          )}
                        </tbody>
                      </table>
                    </div>
                  </>
                )}
              </div>
            );
          })
        )}
      </div>
    </section>
  );
}
