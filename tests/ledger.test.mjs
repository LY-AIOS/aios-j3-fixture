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

test('summarizeLedger aggregates, counts, and sorts currencies deterministically', () => {
  const summary = summarizeLedger([
    { currency: 'usd', amountCents: 125 },
    { currency: 'EUR', amountCents: 300 },
    { currency: 'USD', amountCents: 75 },
    { currency: 'jpy', amountCents: 500 },
  ]);
  assert.deepEqual(summary.currencies, ['EUR', 'JPY', 'USD']);
  assert.equal(summary.totalCount, 4);
  assert.deepEqual(Object.keys(summary.sortedTotals), ['EUR', 'JPY', 'USD']);
  assert.deepEqual(summary.sortedTotals, { EUR: 300, JPY: 500, USD: 200 });
  const empty = summarizeLedger([]);
  assert.deepEqual(empty, { currencies: [], totalCount: 0, sortedTotals: {} });
  assert.throws(() => summarizeLedger([{ currency: 123, amountCents: 10 }]), TypeError);
});

test('formatSummaryJson returns single-line deterministic JSON with sorted keys', () => {
  const line = formatSummaryJson({
    currencies: ['USD', 'EUR'],
    totalCount: 2,
    sortedTotals: { USD: 200, EUR: 100 },
  });
  assert.equal(typeof line, 'string');
  assert.equal(line.includes('\n'), false);
  const parsed = JSON.parse(line);
  assert.equal(parsed.totalCount, 2);
  assert.deepEqual(parsed.currencies, ['EUR', 'USD']);
  assert.deepEqual(Object.keys(parsed.sortedTotals), ['EUR', 'USD']);
  const again = formatSummaryJson({
    currencies: ['EUR', 'USD'],
    totalCount: 2,
    sortedTotals: { EUR: 100, USD: 200 },
  });
  assert.equal(again, line);
});

test('ledger-cli --summary-json works in any argv position and text mode is preserved', (t) => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'ledger-cli-t2-'));
  t.after(() => fs.rmSync(tmp, { recursive: true, force: true }));
  const entriesPath = path.join(tmp, 'entries.json');
  fs.writeFileSync(entriesPath, JSON.stringify([
    { currency: 'usd', amountCents: 40 },
    { currency: 'eur', amountCents: 60 },
  ]));
  const cliPath = path.join(repoRoot, 'bin', 'ledger-cli.mjs');

  const jsonRes = spawnSync(process.execPath, [cliPath, '--summary-json', entriesPath], { encoding: 'utf8' });
  assert.equal(jsonRes.status, 0, jsonRes.stderr);
  const parsed = JSON.parse(jsonRes.stdout.trim());
  assert.deepEqual(parsed.currencies, ['EUR', 'USD']);
  assert.equal(parsed.totalCount, 2);
  assert.deepEqual(parsed.sortedTotals, { EUR: 60, USD: 40 });

  const jsonAlt = spawnSync(process.execPath, [cliPath, entriesPath, '--summary-json'], { encoding: 'utf8' });
  assert.equal(jsonAlt.status, 0, jsonAlt.stderr);
  assert.deepEqual(JSON.parse(jsonAlt.stdout.trim()), parsed);

  const textRes = spawnSync(process.execPath, [cliPath, entriesPath], { encoding: 'utf8' });
  assert.equal(textRes.status, 0, textRes.stderr);
  assert.equal(textRes.stdout.trim(), 'EUR: 60\nUSD: 40');
});
