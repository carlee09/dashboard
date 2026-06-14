import { formatNumber, formatUsd } from "@/lib/format";

type OverviewCardsProps = {
  dexCount: number;
  marketCount: number;
  totalOpenInterest: number | null;
  marketsNearOiCap: number;
};

export default function OverviewCards({
  dexCount,
  marketCount,
  totalOpenInterest,
  marketsNearOiCap
}: OverviewCardsProps) {
  const cards = [
    { label: "HIP-3 DEXs", value: formatNumber(dexCount), helper: "Active deployer-operated venues" },
    { label: "Listed markets", value: formatNumber(marketCount), helper: "Universe assets across HIP-3 DEXs" },
    {
      label: "Total open interest",
      value: totalOpenInterest === null ? "N/A" : formatUsd(totalOpenInterest),
      helper: "Summed when market contexts report OI"
    },
    { label: "Markets at OI cap", value: formatNumber(marketsNearOiCap), helper: "Markets returned by cap monitor" }
  ];

  return (
    <section id="overview" className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
      {cards.map((card) => (
        <div
          key={card.label}
          className="rounded-lg border border-white/80 bg-white/90 p-5 shadow-sm ring-1 ring-gray-950/5"
        >
          <div className="flex items-center justify-between gap-3">
            <p className="text-sm font-medium text-gray-600">{card.label}</p>
            <span className="h-2 w-2 rounded-full bg-teal-500" />
          </div>
          <p className="mt-3 text-3xl font-semibold tracking-tight text-gray-950">{card.value}</p>
          <p className="mt-2 text-xs leading-5 text-gray-500">{card.helper}</p>
        </div>
      ))}
    </section>
  );
}
