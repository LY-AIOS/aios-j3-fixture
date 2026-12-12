#!/usr/bin/env node
import fs from 'node:fs';
import { sumByCurrency } from '../src/ledger.mjs';
import { formatTotalsText } from '../src/format.mjs';

const file = process.argv[2];
if (!file) { console.error("Usage: ledger-cli <entries.json>"); process.exit(2); }
const entries = JSON.parse(fs.readFileSync(file, "utf8"));
const totals = sumByCurrency(entries);
console.log(formatTotalsText(totals));
