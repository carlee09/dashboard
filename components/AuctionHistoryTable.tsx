import type { LedgerUpdate } from "@/lib/hyperliquid";
import { formatAddress, formatDateTime, formatNumber } from "@/lib/format";

export type AuctionHistoryRow = {
  deployer: string;
  dexNames: string[];
  payments: LedgerUpdate[];
  error?: string;
};

export default function AuctionHistoryTable({ rows }: { rows: AuctionHistoryRow[] }) {
  const paymentCount = rows.reduce((total, row) => total + row.payments.length, 0);
  const totalHype = rows.reduce(
    (total, row) =>
      total +
      row.payments.reduce((rowTotal, payment) => {
        const amount = Number(payment.delta?.amount);
        return Number.isFinite(amount) ? rowTotal + amount : rowTotal;
      }, 0),
    0
  );

  return (
    <section className="rounded-lg border border-white/80 bg-white/95 shadow-sm ring-1 ring-gray-950/5">
      <div className="border-b border-gray-200 px-5 py-4">
        <h2 className="text-lg font-semibold text-gray-950">Historical Deploy Gas Payments</h2>
        <p className="mt-1 text-sm text-gray-500">
          This tab reads deployer wallet ledger updates and only displays entries where delta.type is deployGasAuction.
          It is separate from the current auction status and should be interpreted as deployer ledger payment history.
        </p>
      </div>

      <div className="grid gap-3 border-b border-gray-200 bg-slate-50 px-5 py-4 md:grid-cols-3">
        <div className="rounded-lg border border-gray-200 bg-white p-3">
          <p className="text-xs font-medium text-gray-500">Ledger scope</p>
          <p className="mt-1 text-sm font-semibold text-gray-950">HIP-3 deployer wallets</p>
        </div>
        <div className="rounded-lg border border-gray-200 bg-white p-3">
          <p className="text-xs font-medium text-gray-500">Matching entries</p>
          <p className="mt-1 text-sm font-semibold text-gray-950">{formatNumber(paymentCount)} deployGasAuction rows</p>
        </div>
        <div className="rounded-lg border border-gray-200 bg-white p-3">
          <p className="text-xs font-medium text-gray-500">Total shown</p>
          <p className="mt-1 text-sm font-semibold text-gray-950">{formatNumber(totalHype)} HYPE</p>
        </div>
      </div>

      <div className="max-h-[40rem] overflow-auto">
        <table className="min-w-[62rem] divide-y divide-gray-200 text-sm">
          <thead className="sticky top-0 z-10 bg-slate-50 text-left text-xs uppercase tracking-wide text-gray-500">
            <tr>
              <th className="px-5 py-3">DEX / deployer</th>
              <th className="px-5 py-3">Time</th>
              <th className="px-5 py-3 text-right">Amount</th>
              <th className="px-5 py-3">Token</th>
              <th className="px-5 py-3">Hash</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {paymentCount === 0 ? (
              <tr>
                <td className="px-5 py-6 text-sm text-gray-500" colSpan={5}>
                  No deployGasAuction ledger entries were found for the current HIP-3 deployer set.
                </td>
              </tr>
            ) : (
              rows.flatMap((row) =>
                row.payments.map((payment, index) => (
                  <tr key={`${row.deployer}-${payment.hash ?? index}`} className="hover:bg-slate-50">
                    <td className="px-5 py-3 align-top">
                      <p className="font-medium text-gray-950">{row.dexNames.join(", ") || "Unknown DEX"}</p>
                      <p className="mt-1 font-mono text-xs text-gray-500">{formatAddress(row.deployer)}</p>
                    </td>
                    <td className="px-5 py-3 align-top text-gray-700">{formatDateTime(payment.time)}</td>
                    <td className="px-5 py-3 text-right align-top font-semibold tabular-nums text-gray-950">
                      {formatNumber(payment.delta?.amount)}
                    </td>
                    <td className="px-5 py-3 align-top text-gray-700">{payment.delta?.token ?? "N/A"}</td>
                    <td className="max-w-[18rem] truncate px-5 py-3 align-top font-mono text-xs text-gray-600" title={payment.hash}>
                      {payment.hash ?? "N/A"}
                    </td>
                  </tr>
                ))
              )
            )}
          </tbody>
        </table>
      </div>

      {rows.some((row) => row.error) ? (
        <div className="border-t border-gray-200 p-5">
          <p className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900">
            Some deployer ledger reads failed. Available rows are still shown.
          </p>
        </div>
      ) : null}
    </section>
  );
}
