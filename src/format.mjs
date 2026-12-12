export function formatTotalsText(totals) {
  return Object.keys(totals)
    .sort()
    .map((code) => `${code}: ${totals[code]}`)
    .join("\n");
}

export function formatSummaryJson(summary) {
  const currencies = [...(summary?.currencies ?? [])].sort();
  const sourceTotals = summary?.sortedTotals ?? {};
  const sortedTotals = {};
  for (const code of currencies) {
    sortedTotals[code] = sourceTotals[code];
  }
  const normalized = {
    currencies,
    totalCount: summary?.totalCount ?? 0,
    sortedTotals,
  };
  return JSON.stringify(normalized);
}
