# Initial milestone acceptance

Created by Hans Schenker with the help of OpenAI ChatGPT (GPT-6.2).

## Acceptance — 4 December 2026

**M01–M06 complete for their documented initial scopes.** Native CI succeeded at commit `1773852c3331f4f892d19f3f09c7f93a6b75d7c9` ([GitHub Actions run 47344492018](https://github.com/hansschenker/rxjs-topology-policy/actions/runs/47344492018)).

| Acceptance check | Result |
| --- | --- |
| M01/M02/M03 catalogue validation | Pass |
| 127-case dependency-free dispatch check | Pass |
| M04 catalogue: 15 conditional laws + 12 counterexamples | Pass |
| M06: 114 operator names / 120 variants × 4 scenarios × 2 configurations | 960 trace comparisons passed |
| Native construction and focused runtime tests | Pass |
| Combined Node test runner | 161 passed, 0 failed, 0 skipped |
| TypeScript compiler | Pass |
| Shopping-cart workflow example | Pass |

The initial failed run exposed an import-path defect in the reference test harness (root-only onErrorResumeNextWith). After correcting the oracle, all tests passed. No compiler change was required by that failure. The acceptance result establishes coverage of the specified finite tests, not universal behavioral equivalence. M04 proofs remain conditional arguments with regression witnesses, not machine-checked proofs; M06 tests the adapter against the same native backend rather than proving an independent RxJS implementation.
