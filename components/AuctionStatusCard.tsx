import Link from "next/link";
import RawJson from "./RawJson";

function readableEntries(data: unknown) {
  if (!data || typeof data !== "object" || Array.isArray(data)) return [];
  return Object.entries(data as Record<string, unknown>);
}

export default function AuctionStatusCard({
  status,
  error
}: {
  status?: unknown;
  error?: string;
}) {
  return (
    <section className="rounded-lg border border-white/80 bg-white/95 shadow-sm ring-1 ring-gray-950/5">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-200 px-5 py-4">
        <div>
          <h2 className="text-lg font-semibold text-gray-950">Auction Status</h2>
          <p className="mt-1 text-sm text-gray-500">Read-only deploy auction status from the Hyperliquid info endpoint.</p>
        </div>
        <Link className="rounded-lg bg-gray-950 px-3 py-2 text-sm font-medium text-white hover:bg-gray-800" href="/">
          Refresh
        </Link>
      </div>

      <div className="space-y-4 p-5">
        {error ? (
          <p className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-800">{error}</p>
        ) : (
          <>
            <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
              {readableEntries(status).map(([key, value]) => (
                <div key={key} className="rounded-lg border border-gray-200 bg-slate-50 p-3">
                  <p className="text-xs uppercase tracking-wide text-gray-500">{key}</p>
                  <p className="mt-1 break-words text-sm font-medium text-gray-950">
                    {typeof value === "object" ? JSON.stringify(value) : String(value ?? "N/A")}
                  </p>
                </div>
              ))}
            </div>
            <RawJson data={status} />
          </>
        )}
      </div>
    </section>
  );
}
