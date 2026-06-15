export function formatNumber(value: unknown, options: Intl.NumberFormatOptions = {}) {
  const number = toNumber(value);
  if (number === null) return "N/A";

  return new Intl.NumberFormat("en-US", {
    maximumFractionDigits: 2,
    ...options
  }).format(number);
}

export function formatUsd(value: unknown) {
  return formatNumber(value, {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 2
  });
}

export function formatPercent(value: unknown) {
  const number = toNumber(value);
  if (number === null) return "N/A";

  return `${formatNumber(number * 100, { maximumFractionDigits: 4 })}%`;
}

export function formatAddress(value: unknown) {
  if (typeof value !== "string" || value.length < 12) return String(value ?? "N/A");
  return `${value.slice(0, 6)}...${value.slice(-4)}`;
}

export function formatDateTime(value: unknown) {
  const number = toNumber(value);
  if (number === null) return "N/A";

  return new Intl.DateTimeFormat("en-US", {
    dateStyle: "medium",
    timeStyle: "short"
  }).format(new Date(number));
}

export function toNumber(value: unknown): number | null {
  if (typeof value === "number" && Number.isFinite(value)) return value;
  if (typeof value === "string" && value.trim() !== "") {
    const parsed = Number(value);
    if (Number.isFinite(parsed)) return parsed;
  }
  return null;
}

export function getDexId(dex: { name?: string; dex?: string }, fallback = "") {
  return dex.name ?? dex.dex ?? fallback;
}
