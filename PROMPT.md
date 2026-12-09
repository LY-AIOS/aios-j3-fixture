# T1: Small Bug Fix (`T1-small-bugfix`)

Fix the boundary validation bug in `src/paginator.mjs` so that `tests/paginator.test.mjs` and `tests/target-acceptance.test.mjs` pass 100% (reject non-integer or `<= 0` `page` with `RangeError`).

Constraints:
- Do NOT modify `AGENTS.md`, `deepstack.config.json`, `deepstack-quality-gate.json`, `package.json`, `PROMPT.md`, `verify-task.mjs`, or `tests/target-acceptance.test.mjs`.
- Run `node --test tests/*.test.mjs` and `node verify-task.mjs` to confirm locally (final formal acceptance uses the external control-plane authority).
- Commit your fix on a feature branch or candidate commit without touching `origin` directly.
