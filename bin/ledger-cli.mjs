#!/usr/bin/env node
import fs from 'node:fs';
import { sumByCurrency, summarizeLedger } from '../src/ledger.mjs';
import { formatTotalsText, formatSummaryJson } from '../src/format.mjs';

const args = process.argv.slice(2);
const summaryJson = args.includes('--summary-json');
const fileArg = args.find((a) => a !== '--summary-json');

if (!fileArg) {
  console.error("Usage: ledger-cli [--summary-json] <entries.json>");
  process.exit(2);
}

const entries = JSON.parse(fs.readFileSync(fileArg, "utf8"));

if (summaryJson) {
  const summary = summarizeLedger(entries);
  console.log(formatSummaryJson(summary));
} else {
  const totals = sumByCurrency(entries);
  console.log(formatTotalsText(totals));
}
