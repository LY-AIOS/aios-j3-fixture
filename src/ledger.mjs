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
