#!/usr/bin/env node
import fs from 'node:fs';
import { summarizeLedger } from '../src/ledger.mjs';
import { formatSummaryJson, formatTotalsText } from '../src/format.mjs';

const args = process.argv.slice(2);
const summaryJson = args.includes('--summary-json');
const file = args.find((a) => a !== '--summary-json');
if (!file) { console.error('Usage: ledger-cli <entries.json> [--summary-json]'); process.exit(2); }
const entries = JSON.parse(fs.readFileSync(file, 'utf8'));
const summary = summarizeLedger(entries);
if (summaryJson) {
  console.log(formatSummaryJson(summary));
} else {
  console.log(formatTotalsText(summary.sortedTotals));
}
