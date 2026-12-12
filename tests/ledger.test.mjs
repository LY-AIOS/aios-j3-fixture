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

test('summarizeLedger returns sorted currencies, totalCount, and sortedTotals', () => {
  const summary = summarizeLedger([
    { currency: 'usd', amountCents: 125 },
    { currency: 'EUR', amountCents: 300 },
    { currency: 'USD', amountCents: 75 },
    { currency: 'jpy', amountCents: 500 },
  ]);
  assert.deepEqual(summary.currencies, ['EUR', 'JPY', 'USD']);
  assert.equal(summary.totalCount, 4);
  assert.deepEqual(Object.keys(summary.sortedTotals), ['EUR', 'JPY', 'USD']);
  assert.ok(Object.getPrototypeOf(summary.sortedTotals) === Object.prototype, 'sortedTotals must be a plain object');
  assert.deepEqual(summary.sortedTotals, { EUR: 300, JPY: 500, USD: 200 });
});

test('summarizeLedger handles empty input deterministically', () => {
  assert.deepEqual(summarizeLedger([]), { currencies: [], totalCount: 0, sortedTotals: {} });
});

test('summarizeLedger rejects invalid entries with TypeError', () => {
  assert.throws(() => summarizeLedger([{ currency: 123, amountCents: 10 }]), TypeError);
  assert.throws(() => summarizeLedger([{ currency: 'USD', amountCents: 'x' }]), TypeError);
});

test('formatSummaryJson outputs single-line deterministic JSON with sorted keys', () => {
  const summary = summarizeLedger([
    { currency: 'usd', amountCents: 200 },
    { currency: 'eur', amountCents: 100 },
  ]);
  const line = formatSummaryJson(summary);
  assert.equal(typeof line, 'string');
  assert.equal(line.includes('\n'), false, 'JSON output must be single-line');
  const parsed = JSON.parse(line);
  assert.equal(parsed.totalCount, 2);
  assert.deepEqual(parsed.currencies, ['EUR', 'USD']);
  assert.deepEqual(Object.keys(parsed.sortedTotals), ['EUR', 'USD']);
  assert.deepEqual(parsed.sortedTotals, { EUR: 100, USD: 200 });

  const second = formatSummaryJson({ currencies: ['USD', 'EUR'], sortedTotals: { USD: 200, EUR: 100 }, totalCount: 2 });
  assert.equal(JSON.stringify(JSON.parse(second)), second, 'key order must be deterministic');
  assert.deepEqual(JSON.parse(second), JSON.parse(line));
});

test('ledger-cli --summary-json exits 0 and prints deterministic summary JSON', (t) => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'ledger-cli-'));
  t.after(() => fs.rmSync(tmp, { recursive: true, force: true }));
  const entriesPath = path.join(tmp, 'entries.json');
  fs.writeFileSync(entriesPath, JSON.stringify([
    { currency: 'usd', amountCents: 40 },
    { currency: 'eur', amountCents: 60 },
    { currency: 'EUR', amountCents: 1 },
  ]));

  const cliPath = path.join(repoRoot, 'bin', 'ledger-cli.mjs');

  const jsonRes = spawnSync(process.execPath, [cliPath, '--summary-json', entriesPath], { encoding: 'utf8' });
  assert.equal(jsonRes.status, 0, jsonRes.stderr);
  const trimmed = jsonRes.stdout.trim();
  assert.equal(trimmed.includes('\n'), false);
  const parsed = JSON.parse(trimmed);
  assert.deepEqual(parsed.currencies, ['EUR', 'USD']);
  assert.equal(parsed.totalCount, 3);
  assert.deepEqual(parsed.sortedTotals, { EUR: 61, USD: 40 });

  // Flag in any position
  const jsonAlt = spawnSync(process.execPath, [cliPath, entriesPath, '--summary-json'], { encoding: 'utf8' });
  assert.equal(jsonAlt.status, 0, jsonAlt.stderr);
  assert.deepEqual(JSON.parse(jsonAlt.stdout.trim()), parsed);

  // Plain text mode preserved when flag omitted
  const textRes = spawnSync(process.execPath, [cliPath, entriesPath], { encoding: 'utf8' });
  assert.equal(textRes.status, 0, textRes.stderr);
  assert.equal(textRes.stdout.trim(), 'EUR: 61\nUSD: 40');
});
