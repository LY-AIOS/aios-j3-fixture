import test from 'node:test';
import assert from 'node:assert/strict';
import { sumByCurrency, summarizeLedger } from '../src/ledger.mjs';
import { formatTotalsText, formatSummaryJson } from '../src/format.mjs';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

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
    { currency: 'usd', amountCents: 100 },
    { currency: 'EUR', amountCents: 50 },
    { currency: 'USD', amountCents: 25 },
  ]);
  assert.deepEqual(summary.currencies, ['EUR', 'USD']);
  assert.equal(summary.totalCount, 3);
  assert.deepEqual(Object.keys(summary.sortedTotals), ['EUR', 'USD']);
  assert.deepEqual(summary.sortedTotals, { EUR: 50, USD: 125 });
  assert.deepEqual(summarizeLedger([]), { currencies: [], totalCount: 0, sortedTotals: {} });
  assert.throws(() => summarizeLedger([{ currency: 5, amountCents: 1 }]), TypeError);
});

test('formatSummaryJson emits single-line deterministic JSON with sorted keys', () => {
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
  assert.equal(line, formatSummaryJson({
    currencies: ['EUR', 'USD'],
    totalCount: 2,
    sortedTotals: { EUR: 100, USD: 200 },
  }), 'output must be order-independent and deterministic');
});

test('ledger-cli --summary-json prints deterministic JSON and exits 0 (any argv position)', (t) => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'ds-t2-unit-cli-'));
  t.after(() => fs.rmSync(tmp, { recursive: true, force: true }));
  const entriesPath = path.join(tmp, 'entries.json');
  fs.writeFileSync(entriesPath, JSON.stringify([{ currency: 'usd', amountCents: 40 }, { currency: 'eur', amountCents: 60 }]));
  const cliPath = path.join(repoRoot, 'bin', 'ledger-cli.mjs');

  for (const argv of [[cliPath, '--summary-json', entriesPath], [cliPath, entriesPath, '--summary-json']]) {
    const res = spawnSync(process.execPath, argv, { encoding: 'utf8' });
    assert.equal(res.status, 0, res.stderr);
    const trimmed = res.stdout.trim();
    assert.equal(trimmed.includes('\n'), false);
    const parsed = JSON.parse(trimmed);
    assert.deepEqual(parsed.currencies, ['EUR', 'USD']);
    assert.equal(parsed.totalCount, 2);
    assert.deepEqual(parsed.sortedTotals, { EUR: 60, USD: 40 });
  }

  const textRes = spawnSync(process.execPath, [cliPath, entriesPath], { encoding: 'utf8' });
  assert.equal(textRes.status, 0, textRes.stderr);
  assert.equal(textRes.stdout.trim(), 'EUR: 60\nUSD: 40');
});
