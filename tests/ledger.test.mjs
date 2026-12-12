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

test('summarizeLedger returns sorted currencies, totalCount and plain-object sortedTotals', () => {
  const summary = summarizeLedger([
    { currency: 'usd', amountCents: 125 },
    { currency: 'eur', amountCents: 300 },
    { currency: 'USD', amountCents: 75 },
  ]);
  assert.deepEqual(summary.currencies, ['EUR', 'USD']);
  assert.equal(summary.totalCount, 3);
  assert.deepEqual(summary.sortedTotals, { EUR: 300, USD: 200 });
  assert.deepEqual(Object.keys(summary.sortedTotals), ['EUR', 'USD']);
});

test('summarizeLedger handles empty input and rejects invalid entries', () => {
  assert.deepEqual(summarizeLedger([]), { currencies: [], totalCount: 0, sortedTotals: {} });
  assert.throws(() => summarizeLedger([{ currency: 42, amountCents: 10 }]), TypeError);
  assert.throws(() => summarizeLedger([{ currency: 'usd', amountCents: 'x' }]), TypeError);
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
  assert.deepEqual(parsed.sortedTotals, { EUR: 100, USD: 200 });
});

test('ledger-cli --summary-json exits 0 with deterministic JSON in any flag position', (t) => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'ds-t2-unit-cli-'));
  t.after(() => fs.rmSync(tmp, { recursive: true, force: true }));
  const entriesPath = path.join(tmp, 'entries.json');
  fs.writeFileSync(entriesPath, JSON.stringify([{ currency: 'usd', amountCents: 40 }, { currency: 'eur', amountCents: 60 }]));

  const cliPath = path.join(repoRoot, 'bin', 'ledger-cli.mjs');
  for (const argv of [['--summary-json', entriesPath], [entriesPath, '--summary-json']]) {
    const res = spawnSync(process.execPath, [cliPath, ...argv], { encoding: 'utf8' });
    assert.equal(res.status, 0, res.stderr);
    const trimmed = res.stdout.trim();
    assert.equal(trimmed.includes('\n'), false);
    const parsed = JSON.parse(trimmed);
    assert.deepEqual(parsed.currencies, ['EUR', 'USD']);
    assert.equal(parsed.totalCount, 2);
    assert.deepEqual(parsed.sortedTotals, { EUR: 60, USD: 40 });
  }
});

test('ledger-cli preserves plain text mode without the flag', (t) => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'ds-t2-unit-text-'));
  t.after(() => fs.rmSync(tmp, { recursive: true, force: true }));
  const entriesPath = path.join(tmp, 'entries.json');
  fs.writeFileSync(entriesPath, JSON.stringify([{ currency: 'usd', amountCents: 40 }, { currency: 'eur', amountCents: 60 }]));

  const cliPath = path.join(repoRoot, 'bin', 'ledger-cli.mjs');
  const res = spawnSync(process.execPath, [cliPath, entriesPath], { encoding: 'utf8' });
  assert.equal(res.status, 0, res.stderr);
  assert.equal(res.stdout.trim(), 'EUR: 60\nUSD: 40');
});