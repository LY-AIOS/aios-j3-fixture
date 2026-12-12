#!/usr/bin/env node
import fs from 'node:fs';
import { sumByCurrency, summarizeLedger } from '../src/ledger.mjs';
import { formatTotalsText, formatSummaryJson } from '../src/format.mjs';

const args = process.argv.slice(2);
const flags = new Set(['--summary-json']);
const positional = [];
let summaryJson = false;
for (const arg of args) {
  if (flags.has(arg)) {
    summaryJson = true;
  } else {
    positional.push(arg);
  }
}
const file = positional[0];
if (!file) { console.error("Usage: ledger-cli [--summary-json] <entries.json>"); process.exit(2); }
const entries = JSON.parse(fs.readFileSync(file, "utf8"));
if (summaryJson) {
  const summary = summarizeLedger(entries);
  console.log(formatSummaryJson(summary));
} else {
  const totals = sumByCurrency(entries);
  console.log(formatTotalsText(totals));
}