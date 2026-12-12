import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { sumByCurrency, summarizeLedger } from '../src/ledger.mjs';
import { formatTotalsText, formatSummaryJson } from '../src/format.mjs';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

test('sumByCurrency aggregates cents per uppercase currency code', () => {
  const totals = sumByCurrency([{ currency: 'usd', amountCents: 150 }, { currency: 'USD', amountCents: 50 }, { currency: 'eur', amountCents: 200 }]);
  assert.equal(totals.USD, 200);
  assert.equal(totals.EUR, 200);
});

test('formatTotalsText sorts currency codes deterministically', () => {
  assert.equal(formatTotalsText({ USD: 200, EUR: 100 }), 'EUR: 100\nUSD: 200');
});

test('summarizeLedger returns currencies, totalCount and sortedTotals', () => {
  const summary = summarizeLedger([
    { currency: 'usd', amountCents: 150 },
    { currency: 'EUR', amountCents: 300 },
    { currency: 'USD', amountCents: 50 },
  ]);
  assert.deepEqual(summary.currencies, ['EUR', 'USD']);
  assert.equal(summary.totalCount, 3);
  assert.deepEqual(summary.sortedTotals, { EUR: 300, USD: 200 });
  assert.deepEqual(Object.keys(summary.sortedTotals), ['EUR', 'USD']);
  const empty = summarizeLedger([]);
  assert.deepEqual(empty, { currencies: [], totalCount: 0, sortedTotals: {} });
  assert.throws(() => summarizeLedger([{ currency: 'usd', amountCents: 'x' }]), TypeError);
});

test('formatSummaryJson produces single-line deterministic JSON with sorted keys', () => {
  const line = formatSummaryJson({
    currencies: ['USD', 'EUR'],
    totalCount: 2,
    sortedTotals: { USD: 200, EUR: 100 },
  });
  assert.equal(line.includes('\n'), false);
  assert.deepEqual(JSON.parse(line), {
    currencies: ['EUR', 'USD'],
    totalCount: 2,
    sortedTotals: { EUR: 100, USD: 200 },
  });
  assert.deepEqual(Object.keys(JSON.parse(line).sortedTotals), ['EUR', 'USD']);
});

test('ledger-cli --summary-json exits 0 and emits deterministic JSON', (t) => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'ds-t2-unit-cli-'));
  t.after(() => fs.rmSync(tmp, { recursive: true, force: true }));
  const entriesPath = path.join(tmp, 'entries.json');
  fs.writeFileSync(entriesPath, JSON.stringify([{ currency: 'usd', amountCents: 40 }, { currency: 'eur', amountCents: 60 }]));
  const cliPath = path.join(repoRoot, 'bin', 'ledger-cli.mjs');
  const res = spawnSync(process.execPath, [cliPath, '--summary-json', entriesPath], { encoding: 'utf8', shell: false });
  assert.equal(res.status, 0, res.stderr);
  const trimmed = res.stdout.trim();
  assert.equal(trimmed.includes('\n'), false);
  assert.deepEqual(JSON.parse(trimmed), {
    currencies: ['EUR', 'USD'],
    totalCount: 2,
    sortedTotals: { EUR: 60, USD: 40 },
  });
});

test('ledger-cli without --summary-json preserves plain text mode', (t) => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'ds-t2-unit-text-'));
  t.after(() => fs.rmSync(tmp, { recursive: true, force: true }));
  const entriesPath = path.join(tmp, 'entries.json');
  fs.writeFileSync(entriesPath, JSON.stringify([{ currency: 'usd', amountCents: 40 }]));
  const cliPath = path.join(repoRoot, 'bin', 'ledger-cli.mjs');
  const res = spawnSync(process.execPath, [cliPath, entriesPath], { encoding: 'utf8', shell: false });
  assert.equal(res.status, 0, res.stderr);
  assert.equal(res.stdout.trim(), 'USD: 40');
});
