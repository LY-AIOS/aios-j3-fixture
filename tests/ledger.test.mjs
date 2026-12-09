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

test('summarizeLedger returns sorted currencies and plain totals object', () => {
  const summary = summarizeLedger([
    { currency: 'usd', amountCents: 125 },
    { currency: 'EUR', amountCents: 300 },
    { currency: 'USD', amountCents: 75 },
    { currency: 'jpy', amountCents: 500 },
  ]);
  assert.deepEqual(summary, {
    currencies: ['EUR', 'JPY', 'USD'],
    totalCount: 4,
    sortedTotals: { EUR: 300, JPY: 500, USD: 200 },
  });
  assert.equal(Object.getPrototypeOf(summary.sortedTotals), Object.prototype);
  assert.deepEqual(Object.keys(summary.sortedTotals), ['EUR', 'JPY', 'USD']);
  assert.deepEqual(summarizeLedger([]), { currencies: [], totalCount: 0, sortedTotals: {} });
  assert.throws(() => summarizeLedger([{ currency: 123, amountCents: 10 }]), TypeError);
});

test('formatSummaryJson emits single-line deterministic JSON with sorted keys', () => {
  const line = formatSummaryJson({ currencies: ['USD', 'EUR'], totalCount: 2, sortedTotals: { USD: 200, EUR: 100 } });
  assert.equal(typeof line, 'string');
  assert.equal(line.includes('\n'), false);
  assert.equal(line, '{"currencies":["EUR","USD"],"totalCount":2,"sortedTotals":{"EUR":100,"USD":200}}');
});

test('ledger-cli --summary-json exits 0 in any argv position and preserves text mode', (t) => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'ds-ledger-cli-'));
  t.after(() => fs.rmSync(tmp, { recursive: true, force: true }));
  const entriesPath = path.join(tmp, 'entries.json');
  fs.writeFileSync(entriesPath, JSON.stringify([
    { currency: 'usd', amountCents: 40 },
    { currency: 'eur', amountCents: 60 },
  ]));
  const cliPath = path.join(repoRoot, 'bin', 'ledger-cli.mjs');

  const before = spawnSync(process.execPath, [cliPath, '--summary-json', entriesPath], { encoding: 'utf8' });
  assert.equal(before.status, 0, before.stderr);
  assert.deepEqual(JSON.parse(before.stdout.trim()), {
    currencies: ['EUR', 'USD'],
    totalCount: 2,
    sortedTotals: { EUR: 60, USD: 40 },
  });

  const after = spawnSync(process.execPath, [cliPath, entriesPath, '--summary-json'], { encoding: 'utf8' });
  assert.equal(after.status, 0, after.stderr);
  assert.deepEqual(JSON.parse(after.stdout.trim()), JSON.parse(before.stdout.trim()));

  const text = spawnSync(process.execPath, [cliPath, entriesPath], { encoding: 'utf8' });
  assert.equal(text.status, 0, text.stderr);
  assert.equal(text.stdout.trim(), 'EUR: 60\nUSD: 40');
});
