# T2: Cross-File Feature (`T2-cross-file-feature`)

Implement deterministic `--summary-json` output across `src/ledger.mjs`, `src/format.mjs`, `bin/ledger-cli.mjs`, and `tests/ledger.test.mjs`:
1. In `src/ledger.mjs`, export `summarizeLedger(entries)` returning `{ currencies, totalCount, sortedTotals }` (with sorted currency keys and plain object `sortedTotals` in sorted key order).
2. In `src/format.mjs`, export `formatSummaryJson(summary)` returning single-line deterministic JSON with sorted currency keys.
3. In `bin/ledger-cli.mjs`, support `--summary-json` flag (in any argv position alongside `<entries.json>`) while preserving plain text mode when omitted.
4. Add unit + CLI tests in `tests/ledger.test.mjs` covering `summarizeLedger`, `formatSummaryJson`, and `--summary-json` CLI exit 0.

Constraints:
- Zero external npm dependencies.
- Do NOT modify `AGENTS.md`, `deepstack.config.json`, `deepstack-quality-gate.json`, `package.json`, `PROMPT.md`, `verify-task.mjs`, or `tests/target-acceptance.test.mjs`.
