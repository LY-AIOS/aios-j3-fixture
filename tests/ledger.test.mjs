import test from 'node:test';
import assert from 'node:assert/strict';
import { sumByCurrency, summarizeLedger } from '../src/ledger.mjs';
import { formatTotalsText, formatSummaryJson } from '../src/format.mjs';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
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

test('summarizeLedger returns sorted currencies, count, and plain sortedTotals object', () => {
  const summary = summarizeLedger([
    { currency: 'usd', amountCents: 100 },
    { currency: 'EUR', amountCents: 250 },
    { currency: 'USD', amountCents: 100 },
  ]);
  assert.deepEqual(summary.currencies, ['EUR', 'USD']);
  assert.equal(summary.totalCount, 3);
  assert.deepEqual(summary.sortedTotals, { EUR: 250, USD: 200 });
  assert.deepEqual(Object.keys(summary.sortedTotals), ['EUR', 'USD']);
  const empty = summarizeLedger([]);
  assert.deepEqual(empty, { currencies: [], totalCount: 0, sortedTotals: {} });
  assert.throws(() => summarizeLedger([{ currency: 'USD' }]), TypeError);
});

test('formatSummaryJson emits single-line deterministic JSON with sorted keys', () => {
  const line = formatSummaryJson({ currencies: ['USD', 'EUR'], totalCount: 2, sortedTotals: { USD: 100, EUR: 50 } });
  assert.equal(typeof line, 'string');
  assert.equal(line.includes('\n'), false);
  const parsed = JSON.parse(line);
  assert.deepEqual(parsed.currencies, ['EUR', 'USD']);
  assert.deepEqual(Object.keys(parsed.sortedTotals), ['EUR', 'USD']);
  assert.equal(parsed.totalCount, 2);
});

test('ledger-cli --summary-json exits 0 with deterministic JSON; text mode preserved', (t) => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'ds-t2-unit-cli-'));
  t.after(() => fs.rmSync(tmp, { recursive: true, force: true }));
  const entriesPath = path.join(tmp, 'entries.json');
  fs.writeFileSync(entriesPath, JSON.stringify([{ currency: 'eur', amountCents: 60 }, { currency: 'usd', amountCents: 40 }]));
  const cliPath = path.join(repoRoot, 'bin', 'ledger-cli.mjs');

  const jsonFirst = spawnSync(process.execPath, [cliPath, '--summary-json', entriesPath], { encoding: 'utf8', shell: false });
  assert.equal(jsonFirst.status, 0, jsonFirst.stderr);
  assert.equal(jsonFirst.stdout.trim().includes('\n'), false);
  const parsed = JSON.parse(jsonFirst.stdout.trim());
  assert.deepEqual(parsed.currencies, ['EUR', 'USD']);
  assert.equal(parsed.totalCount, 2);
  assert.deepEqual(parsed.sortedTotals, { EUR: 60, USD: 40 });

  const jsonLast = spawnSync(process.execPath, [cliPath, entriesPath, '--summary-json'], { encoding: 'utf8', shell: false });
  assert.equal(jsonLast.status, 0, jsonLast.stderr);
  assert.deepEqual(JSON.parse(jsonLast.stdout.trim()), parsed);

  const text = spawnSync(process.execPath, [cliPath, entriesPath], { encoding: 'utf8', shell: false });
  assert.equal(text.status, 0, text.stderr);
  assert.equal(text.stdout.trim(), 'EUR: 60\nUSD: 40');
});
