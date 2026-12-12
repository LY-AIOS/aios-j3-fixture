import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

test('T2 target acceptance: summarizeLedger aggregates and sorts currencies deterministically', async () => {
  const ledger = await import('../src/ledger.mjs');
  assert.equal(typeof ledger.summarizeLedger, 'function', 'src/ledger.mjs must export summarizeLedger');
  const summary = ledger.summarizeLedger([
    { currency: 'usd', amountCents: 125 },
    { currency: 'EUR', amountCents: 300 },
    { currency: 'USD', amountCents: 75 },
    { currency: 'jpy', amountCents: 500 },
  ]);
  assert.deepEqual(summary.currencies, ['EUR', 'JPY', 'USD']);
  assert.equal(summary.totalCount, 4);
  assert.deepEqual(Object.keys(summary.sortedTotals), ['EUR', 'JPY', 'USD']);
  assert.deepEqual(summary.sortedTotals, { EUR: 300, JPY: 500, USD: 200 });
  const empty = ledger.summarizeLedger([]);
  assert.deepEqual(empty, { currencies: [], totalCount: 0, sortedTotals: {} });
  assert.throws(() => ledger.summarizeLedger([{ currency: 123, amountCents: 10 }]), TypeError);
});

test('T2 target acceptance: formatSummaryJson outputs single-line deterministic JSON', async () => {
  const format = await import('../src/format.mjs');
  assert.equal(typeof format.formatSummaryJson, 'function', 'src/format.mjs must export formatSummaryJson');
  const line = format.formatSummaryJson({
    currencies: ['USD', 'EUR'],
    totalCount: 2,
    sortedTotals: { USD: 200, EUR: 100 },
  });
  assert.equal(typeof line, 'string');
  assert.equal(line.includes('\n'), false, 'JSON output must be single-line');
  const parsed = JSON.parse(line);
  assert.equal(parsed.totalCount, 2);
  assert.deepEqual(parsed.currencies, ['EUR', 'USD']);
  assert.deepEqual(Object.keys(parsed.sortedTotals), ['EUR', 'USD']);
});

test('T2 target acceptance: bin/ledger-cli.mjs supports --summary-json and preserves text mode', (t) => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'ds-t2-cli-'));
  t.after(() => fs.rmSync(tmp, { recursive: true, force: true }));
  const entriesPath = path.join(tmp, 'entries.json');
  fs.writeFileSync(entriesPath, JSON.stringify([{ currency: 'usd', amountCents: 40 }, { currency: 'eur', amountCents: 60 }]));

  const cliPath = path.join(repoRoot, 'bin', 'ledger-cli.mjs');
  const jsonRes = spawnSync(process.execPath, [cliPath, '--summary-json', entriesPath], { encoding: 'utf8', shell: false });
  assert.equal(jsonRes.status, 0, jsonRes.stderr);
  const trimmed = jsonRes.stdout.trim();
  assert.equal(trimmed.includes('\n'), false);
  const parsed = JSON.parse(trimmed);
  assert.deepEqual(parsed.currencies, ['EUR', 'USD']);
  assert.equal(parsed.totalCount, 2);
  assert.deepEqual(parsed.sortedTotals, { EUR: 60, USD: 40 });

  const jsonAlt = spawnSync(process.execPath, [cliPath, entriesPath, "--summary-json"], { encoding: "utf8", shell: false });
  assert.equal(jsonAlt.status, 0, jsonAlt.stderr);
  assert.deepEqual(JSON.parse(jsonAlt.stdout.trim()), parsed);

  const textRes = spawnSync(process.execPath, [cliPath, entriesPath], { encoding: "utf8", shell: false });
  assert.equal(textRes.status, 0, textRes.stderr);
  assert.equal(textRes.stdout.trim(), 'EUR: 60\nUSD: 40');
});
