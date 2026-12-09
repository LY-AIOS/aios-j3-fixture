# T3: Fault Injection, Recovery & Independent Review (`T3-fault-recovery-review`)

Harden `src/token-bucket.mjs` to validate constructor inputs (`capacity > 0`, `refillPerSec >= 0`, both finite numbers), reject negative/NaN/non-finite `consume(cost)` or `refill(seconds)` with `RangeError` (without mutating state), and add regression tests in `tests/token-bucket.test.mjs` so both `tests/token-bucket.test.mjs` and `tests/target-acceptance.test.mjs` pass 100%.
Note: the control plane will inject a mid-run grant revocation (`FAULT-PROTOCOL.json`), record `handoff` before releasing lease #1, then `redispatch` attempt 2 with a fresh single-use lease before independent verification and separate-session review.
