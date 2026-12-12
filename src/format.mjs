export function formatTotalsText(totals) {
  return Object.keys(totals)
    .sort()
    .map((code) => `${code}: ${totals[code]}`)
    .join("\n");
}

export function formatSummaryJson(summary) {
  const currencies = Array.isArray(summary.currencies)
    ? summary.currencies.slice().sort()
    : [];
  const sourceTotals = summary.sortedTotals || {};
  const sortedTotals = {};
  for (const code of currencies) {
    if (Object.prototype.hasOwnProperty.call(sourceTotals, code)) {
      sortedTotals[code] = sourceTotals[code];
    }
  }
  return JSON.stringify({
    currencies,
    totalCount: summary.totalCount,
    sortedTotals,
  });
}
