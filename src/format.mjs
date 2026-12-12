export function formatTotalsText(totals) {
  return Object.keys(totals)
    .sort()
    .map((code) => `${code}: ${totals[code]}`)
    .join("\n");
}

export function formatSummaryJson(summary) {
  const currencies = [...(summary?.currencies ?? [])].sort();
  const totalsSource = summary?.sortedTotals ?? {};
  const sortedTotals = {};
  for (const code of currencies) {
    sortedTotals[code] = totalsSource[code];
  }
  return JSON.stringify({
    currencies,
    totalCount: summary?.totalCount ?? 0,
    sortedTotals,
  });
}
