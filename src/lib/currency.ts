const usd = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });

/** 31240 → "$312.40" */
export function formatCents(cents: number): string {
  return usd.format(cents / 100);
}

/** "312.4" | "$1,249.00" → 124900. Returns NaN for anything that is not a valid amount. */
export function parseUsdToCents(input: string): number {
  const cleaned = input.replace(/[$,\s]/g, "");
  if (!/^\d+(\.\d{0,2})?$/.test(cleaned)) return Number.NaN;
  return Math.round(Number(cleaned) * 100);
}

/** Agents may issue refunds up to this amount without Supervisor approval. */
export const AGENT_REFUND_LIMIT_CENTS = 20000;
