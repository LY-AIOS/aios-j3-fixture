export function sumByCurrency(entries) {
  const totals = Object.create(null);
  for (const entry of entries) {
    if (!entry || typeof entry.currency !== "string" || !Number.isFinite(entry.amountCents)) {
      throw new TypeError("invalid ledger entry");
    }
    const code = entry.currency.toUpperCase();
    totals[code] = (totals[code] || 0) + entry.amountCents;
  }
  return totals;
}

export function summarizeLedger(entries) {
  const totals = sumByCurrency(entries);
  const currencies = Object.keys(totals).sort();
  const sortedTotals = {};
  for (const code of currencies) {
    sortedTotals[code] = totals[code];
  }
  let totalCount = 0;
  for (const entry of entries) {
    totalCount += 1;
  }
  return { currencies, totalCount, sortedTotals };
}
