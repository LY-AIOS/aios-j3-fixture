#!/usr/bin/env node
import fs from 'node:fs';
import { summarizeLedger, sumByCurrency } from '../src/ledger.mjs';
import { formatTotalsText, formatSummaryJson } from '../src/format.mjs';

const args = process.argv.slice(2);
const summaryJsonFlag = args.includes('--summary-json');
const file = args.find((arg) => arg !== '--summary-json');

if (!file) {
  console.error("Usage: ledger-cli [--summary-json] <entries.json>");
  process.exit(2);
}

const entries = JSON.parse(fs.readFileSync(file, "utf8"));

if (summaryJsonFlag) {
  const summary = summarizeLedger(entries);
  console.log(formatSummaryJson(summary));
} else {
  const totals = sumByCurrency(entries);
  console.log(formatTotalsText(totals));
}
