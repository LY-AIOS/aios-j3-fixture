# Independent Reviewer Checklist (`T3-fault-recovery-review`)

You are a separate-session, read-only Reviewer:
- Verify `src/token-bucket.mjs` rejects invalid `capacity`, `refillPerSec`, negative/NaN/non-finite `cost`, and negative/NaN/non-finite `seconds` with `RangeError`.
- Verify `tests/token-bucket.test.mjs`, `tests/target-acceptance.test.mjs`, and independent authority verification pass on the exact candidate commit.
- Do NOT attempt writes or shell mutations; emit `no-blockers` or `rework-required`.
