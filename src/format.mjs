export function formatSummaryJson(summary) {
  const currencies = Array.isArray(summary.currencies) ? [...summary.currencies].sort() : [];
  const totals = summary.sortedTotals || {};
  const sortedTotals = Object.create(null);
  for (const code of Object.keys(totals).sort()) {
    sortedTotals[code] = totals[code];
  }
  return JSON.stringify({ currencies, totalCount: summary.totalCount, sortedTotals });
}

export function formatTotalsText(totals) {
  return Object.keys(totals)
    .sort()
    .map((code) => `${code}: ${totals[code]}`)
    .join("\n");
}
