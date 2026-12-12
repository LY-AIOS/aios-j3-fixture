export function formatTotalsText(totals) {
  return Object.keys(totals)
    .sort()
    .map((code) => `${code}: ${totals[code]}`)
    .join("\n");
}

export function formatSummaryJson(summary) {
  const currencies = Array.isArray(summary.currencies) ? [...summary.currencies].sort() : [];
  const sortedTotals = {};
  for (const code of [...Object.keys(summary.sortedTotals || {})].sort()) {
    sortedTotals[code] = summary.sortedTotals[code];
  }
  return JSON.stringify({
    currencies,
    totalCount: summary.totalCount,
    sortedTotals,
  });
}
