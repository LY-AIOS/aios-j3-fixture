#!/usr/bin/env node
import fs from 'node:fs';
import { sumByCurrency, summarizeLedger } from '../src/ledger.mjs';
import { formatTotalsText, formatSummaryJson } from '../src/format.mjs';

const args = process.argv.slice(2);
const summaryJson = args.includes('--summary-json');
const positional = args.filter((arg) => arg !== '--summary-json');
const file = positional[0];
if (!file || positional.length > 1) {
  console.error("Usage: ledger-cli [--summary-json] <entries.json>");
  process.exit(2);
}
const entries = JSON.parse(fs.readFileSync(file, "utf8"));
if (summaryJson) {
  console.log(formatSummaryJson(summarizeLedger(entries)));
} else {
  console.log(formatTotalsText(sumByCurrency(entries)));
}
