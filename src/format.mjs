export function formatTotalsText(totals) {
  return Object.keys(totals)
    .sort()
    .map((code) => `${code}: ${totals[code]}`)
    .join("\n");
}

export function formatSummaryJson(summary) {
  if (!summary || !Array.isArray(summary.currencies)) {
    throw new TypeError("invalid ledger summary");
  }
  const currencies = [...summary.currencies].sort();
  const sortedTotals = {};
  for (const code of currencies) {
    sortedTotals[code] = summary.sortedTotals[code];
  }
  return JSON.stringify({
    currencies,
    totalCount: summary.totalCount,
    sortedTotals,
  });
}
