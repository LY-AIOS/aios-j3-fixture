import test from 'node:test';
import assert from 'node:assert/strict';
import { sumByCurrency, summarizeLedger } from '../src/ledger.mjs';
import { formatTotalsText, formatSummaryJson } from '../src/format.mjs';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

test('sumByCurrency aggregates cents per uppercase currency code', () => {
  const totals = sumByCurrency([{ currency: 'usd', amountCents: 150 }, { currency: 'USD', amountCents: 50 }, { currency: 'eur', amountCents: 200 }]);
  assert.equal(totals.USD, 200);
  assert.equal(totals.EUR, 200);
});

test('formatTotalsText sorts currency codes deterministically', () => {
  assert.equal(formatTotalsText({ USD: 200, EUR: 100 }), 'EUR: 100\nUSD: 200');
});

test('summarizeLedger returns currencies, totalCount, and sortedTotals', () => {
  const entries = [
    { currency: 'usd', amountCents: 150 },
    { currency: 'EUR', amountCents: 100 },
    { currency: 'USD', amountCents: 50 },
    { currency: 'jpy', amountCents: 7 },
  ];
  const summary = summarizeLedger(entries);
  assert.deepEqual(summary.currencies, ['EUR', 'JPY', 'USD']);
  assert.equal(summary.totalCount, 4);
  assert.deepEqual(summary.sortedTotals, { EUR: 100, JPY: 7, USD: 200 });
  assert.deepEqual(Object.keys(summary.sortedTotals), ['EUR', 'JPY', 'USD']);
});

test('formatSummaryJson emits single-line deterministic JSON with sorted keys', () => {
  const summary = summarizeLedger([
    { currency: 'usd', amountCents: 200 },
    { currency: 'eur', amountCents: 100 },
  ]);
  const json = formatSummaryJson(summary);
  assert.equal(json, '{"currencies":["EUR","USD"],"totalCount":2,"sortedTotals":{"EUR":100,"USD":200}}');
  assert.ok(!json.includes('\n'));
  const parsed = JSON.parse(json);
  assert.deepEqual(parsed.currencies, ['EUR', 'USD']);
  assert.equal(parsed.totalCount, 2);
  assert.deepEqual(Object.keys(parsed.sortedTotals), ['EUR', 'USD']);
});

test('CLI --summary-json exits 0 with deterministic JSON output', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ledger-cli-'));
  const file = path.join(dir, 'entries.json');
  fs.writeFileSync(file, JSON.stringify([
    { currency: 'usd', amountCents: 150 },
    { currency: 'EUR', amountCents: 100 },
    { currency: 'USD', amountCents: 50 },
  ]));
  try {
    for (const argv of [['--summary-json', file], [file, '--summary-json']]) {
      const res = spawnSync(process.execPath, [path.join('bin', 'ledger-cli.mjs'), ...argv], {
        cwd: new URL('..', import.meta.url).pathname,
        encoding: 'utf8',
      });
      assert.equal(res.status, 0, res.stderr);
      assert.equal(res.stdout.trim(), '{"currencies":["EUR","USD"],"totalCount":3,"sortedTotals":{"EUR":100,"USD":200}}');
    }
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('CLI plain text mode preserved when --summary-json omitted', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ledger-cli-'));
  const file = path.join(dir, 'entries.json');
  fs.writeFileSync(file, JSON.stringify([
    { currency: 'usd', amountCents: 150 },
    { currency: 'EUR', amountCents: 100 },
  ]));
  try {
    const res = spawnSync(process.execPath, [path.join('bin', 'ledger-cli.mjs'), file], {
      cwd: new URL('..', import.meta.url).pathname,
      encoding: 'utf8',
    });
    assert.equal(res.status, 0, res.stderr);
    assert.equal(res.stdout.trim(), 'EUR: 100\nUSD: 150');
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});
