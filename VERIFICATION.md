# M06 — Behavioral Verification against RxJS 7.8.2

Created by Hans Schenker with the help of OpenAI ChatGPT (GPT-6.2).

## 1. Verification contract

The policy compiler is an adapter over pinned RxJS 7.8.2, not an independent implementation of its subscription machinery. Therefore differential testing primarily verifies compiler dispatch, operand routing, legacy normalization, output kinds and workflow contracts. Comparing against native operators cannot discover defects common to both sides in RxJS itself.

M06 has four layers:

| Layer | Obligation |
| --- | --- |
| Catalogue | M01/M02/M03 inventories and all 127 grammar cases remain consistent. |
| Compiler construction | Every case builds with required and representative configured operands; invalid shapes reject. |
| Native profile differential | Compare all 114 exported operator names and all 120 profile-to-case references against the directly named native operator. |
| Algebra and focused runtime | Check 15 conditional laws, 12 negative witnesses, laziness, cancellation, sharing, observer lifecycle and type checking. |

## 2. Differential oracle

[test/differential.test.mjs](test/differential.test.mjs) contains a direct reference adapter for each native operator name (including legacy aliases), separate from compiler dispatch. Both sides use fresh sources, control streams, state, callbacks and TestScheduler. Each of the 120 profile variants runs in four source scenarios (finite, empty, error, early cancellation), with required-only and representative configured operands. That is 960 planned trace comparisons. Native operator names are resolved using each M01 profile's actual import paths: prefer rxjs/operators for colliding legacy names, and use the root export for root-only onErrorResumeNextWith.

Trace fields are virtual time, next values, error/complete, subscription opening/teardown of named upstream and inner/control sources, user projection/predicate/reducer/hook invocation and nested Observable outputs. A window or keyed group is recorded and subscribed immediately; routing subscribes to both branches. Manual connectables are explicitly connected; share/refCount use multiple and late consumers. At the observation horizon all subscriptions are closed. Errors are normalized by name/message and selected metadata, not stack trace or object identity.

The configured fixture exercises representative optional operands; it does not enumerate every overload or numeric edge case. Some options only apply to legacy aliases. The oracle uses named native operators with equivalent normalized arguments. Production and consumption have separate construction and focused runtime checks; they are outside the 114 pipeable-name differential inventory.

## 3. Laws and counterexamples

M04's [algebra](ALGEBRA.md) supplies conditional equivalence arguments. [test/algebra.test.mjs](test/algebra.test.mjs) exercises every catalogue ID. These finite witnesses do not establish general algebraic equivalence. Counterexamples protect against unsafe optimization.

## 4. Running verification

```sh
npm install
npm run check
npm run test:differential
npm run test:algebra
```

The CI workflow runs structural checks, native construction, runtime and differential tests, algebra regressions, TypeScript checking and the shopping-cart example. A successful CI run is the acceptance criterion for the initial milestone scope. The dependency registry is unavailable in the authoring container; the test results must be confirmed via GitHub Actions or locally with dependencies installed.

## 5. Verification history

The first CI execution passed 159 of 161 tests. Both failures concerned the differential oracle resolving the root-only onErrorResumeNextWith from the operators subpath. The oracle now follows the profile import inventory. This was a test harness defect, not a compiler behavioral mismatch. See [first CI run](https://github.com/hansschenker/rxjs-topology-policy/actions/runs/47344324084).

## 6. Limits

No finite test suite proves exhaustive behavioral parity. This suite establishes broad profile coverage with a fixed observation horizon and deterministic fixtures, not all scheduler implementations, arbitrary callback behavior, numerical corner cases, reentrancy patterns, custom ObservableInput interop or deprecated overloads. M04 is a conditional law catalogue with proof sketches, not a machine-checked proof. Later research can add randomized model-based testing, explicit transition systems and more adversarial traces without changing the 10-topology / 29-term teaching vocabulary.
