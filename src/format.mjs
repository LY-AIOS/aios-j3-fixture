export function formatTotalsText(totals) {
  return Object.keys(totals)
    .sort()
    .map((code) => `${code}: ${totals[code]}`)
    .join("\n");
}

export function formatSummaryJson(summary) {
  const currencies = [...(summary.currencies || [])].sort();
  const sortedTotals = {};
  for (const code of currencies) {
    sortedTotals[code] = summary.sortedTotals ? summary.sortedTotals[code] : 0;
  }
  return JSON.stringify({
    currencies,
    totalCount: summary.totalCount,
    sortedTotals,
  });
}
