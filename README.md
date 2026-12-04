# RxJS — Topology and Policy Atlas

### From Typed Topology to Policy to Operator

Created by Hans Schenker with the help of OpenAI ChatGPT (GPT-6.2).

**M01 + M02 + M03 + M04 + M05 + M06 — 4 December 2026 · RxJS 7.8.2**

> Learn the topologies. Understand the policies. Derive the operators.

RxJS is a reactive workflow engine. Its operator vocabulary can be understood through typed dataflow structures, behavioral policies and configuration, rather than memorized as unrelated names.

```mermaid
flowchart TD
  T["Typed Topology — structure, ports, cardinality"] --> P["Policy — behavior and execution"]
  P --> O["Operator — configured implementation"]
  O --> W["Business workflow — composition"]
```

## Initial results

| Measure | Count |
| --- | ---: |
| TDT structural patterns | 10 |
| Pipeable names in rxjs/operators | 113 |
| Pipeable names in root Operators section | 107 |
| Distinct pipeable names in their union | 114 |
| Classified | 114 |
| Policy families used by pipeable operators | 11 |
| Distinct qualified policy choices | 72 |
| Distinct unqualified policy labels | 66 |

The **82** topology + qualified-choice count is an initial descriptive vocabulary, not a proven minimum or exact learning burden. Policy families are categories, not additional choices in that count. Some familiar names are aliases; same-named choices in different families need not mean the same thing. Parameters and defaults do not count as policy names. Production-only choices are recorded separately.

## M02 — Normalized Policy Vocabulary

| Metric | M01 | M02 |
| --- | ---: | ---: |
| Typed topologies | 10 | 10 |
| Named policy choices / reusable terms | 72 | 29 |
| Combined named vocabulary | 82 | 39 |
| Pipeable names accounted for | 114 | 114 |

Six groups: event (6), control (4), memory (4), admission (4), action (8), representation & clock (3). M02 maps every M01 policy to a reusable term set plus recipe sketch and projects the mapping onto all 114 operators. The original atlas is preserved. The count is a teaching vocabulary convention, not a proven semantic minimum. Roles, configuration, state, ordered rules and recipe distinctions still matter.

- [M02 normalization analysis and complete mapping](NORMALIZATION.md)
- [M02 normalized operator atlas](NORMALIZED-ATLAS.md)
- [Machine-readable normalization](normalization.json)
- Run `node verify-normalization.mjs` to check coverage.

## Milestones

| Milestone | Objective | Status |
| --- | --- | --- |
| M01 | Complete pipeable operator classification | Complete |
| M02 | Normalize and reduce named policy vocabulary | Complete (analytical mapping) |
| M03 | Specify legal topology-policy combinations and required configuration | Complete (structural grammar) |
| M04 | Establish derivation/composition rules | Complete (15 conditional laws, 12 counterexamples; CI passed) |
| M05 | Implement policy-oriented API | Complete (127 cases; baseline CI passed) |
| M06 | Verify RxJS 7.8.2 behavioral parity | Complete for declared test scope (960 comparisons; CI passed) |

## M03 — Topology and Policy Grammar

The same 10 structural patterns and 29 normalized terms are now bound to a constructive, closed grammar with 23 derived families, 127 legal cases (111 operator and 16 API-boundary cases), and 114 operator profiles. Each case declares typed ports, required/optional operands, connection ownership, ordered rule sketches, terminal and teardown constraints.

- [M03 grammar specification](GRAMMAR.md)
- [M03 operator grammar profiles](GRAMMAR-ATLAS.md)
- [Machine-readable grammar and fixtures](grammar.json)
- [Symbolic TypeScript recipe union](grammar-types.ts)
- [Structural validator](grammar-validator.mjs)
- Run `node verify-grammar.mjs` for coverage and 23 positive/negative shape fixtures.

The grammar is a design specification, not yet an executable RxJS interpreter or behavioral parity claim. Grammar forms are derived constructions, not extra primitive vocabulary names.

## M05 — RxJS Policy Compiler

The grammar is now executable through a class-free adapter compiler targeting RxJS 7.8.2. All 127 cases (111 operator + 16 API boundary) are mapped, preserving all 114 export-name profiles. The compiler validates symbolic recipes and runtime operand shapes and delegates connection, scheduling, cancellation and sharing to RxJS.

```javascript
import { of } from 'rxjs';
import { effect, bufferWith } from './src/index.mjs';

of(1, 2, 3).pipe(
  effect(n => of(n * 10), 'switch'),
  bufferWith({ kind: 'count', size: 2 })
).subscribe(console.log);
```

- [M05 implementation guide](IMPLEMENTATION.md)
- [Public API](src/index.mjs) and [compiler](src/compiler.mjs)
- [TypeScript declarations](src/index.d.mts)
- [Shopping-cart workflow](examples/shopping-cart.mjs)
- [Verification workflow](.github/workflows/verify.yml) and [native construction coverage](test/native-coverage.test.mjs)

Run `npm install && npm run check` in Node 22+. Structural compiler dispatch checks passed for every case during authoring; native-RxJS runtime and type tests require dependency installation. M04 now documents conditional laws; M06 compares the compiler with native operators. Exhaustive behavioral parity is not claimed.

## M04 — Algebra and M06 — Behavioral Verification

- [Algebra of typed topologies and policies](ALGEBRA.md) — 15 conditional laws, 12 counterexamples and observation levels.
- [Machine-readable laws](algebra.json) and [ordered composition functions](src/composition.mjs).
- [Behavioral verification](VERIFICATION.md) — 114 operator names, 120 grammar variants, four source scenarios and two configuration forms (960 differential comparisons passed).
- [Differential tests](test/differential.test.mjs) and [algebra tests](test/algebra.test.mjs).

Run `npm run check` on Node 22 with pinned dependencies. CI is the acceptance gate. Tests cover a declared finite domain; neither the law catalogue nor the differential suite proves unrestricted equivalence or exhaustive behavioral parity.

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

## Documentation website

The repository includes a Vite/VitePress documentation site with a milestone sidebar, local search and 114 generated operator references. The original analyses and JSON data remain the single source of truth.

```sh
npm install
npm run docs:dev
npm run docs:build
npm run docs:preview
```

See [documentation instructions](docs/README.md) for generation, verification and deployment base configuration. GitHub Actions checks the production build; publication is not enabled by this setup.

## Documents

- [Complete operator atlas](ATLAS.md) — every pipeable export, with topology, policies and behavior.
- [Machine-readable classification](atlas.json) — typed topology catalogue, policy dictionary and verified inventory.
- [API boundary](API-BOUNDARY.md) — sources, static combinators, sharing, consumption and other API roles.
- [Derivation principles](DERIVATION.md) — policy specialization, composition and semantic caveats.

## Two dimensions

| Structural pattern | TDT ports | Cω example |
| --- | --- | --- |
| Production | 0 → 1 | ∅ → T* |
| Transformation | 1 → 1 | T* → R* |
| Combination | N → 1 | A* × B* → R* |
| Distribution | 1 → N | T* → T* × … × T* |
| Dynamic Expansion | 1 → 1, internal dynamic fan-out | T* → (R*)* |
| Flattening | 1 → 1, internal fan-in | (T*)* → T* |
| Buffering | 1 → 1 | T* → [T]* |
| Windowing | 1 → 1, internal fan-out | T* → (T*)* |
| Consumption | 1 → 0 | T* → ∅ |
| Feedback | cycle | Action* → Model* → Action* |

These are the ten composable patterns of [Typed Dataflow Topology](https://github.com/hansschenker/rxjs-tdt), not disjoint primitive graph operations. Distribution refers to execution or routing rather than a literal function signature.

The behavioral dimension contains topology-local value, coordination and boundary families, plus eight cross-cutting families: concurrency, timing, scheduling, lifetime, sharing, recovery, observation and protocol. The separate source family describes production choices outside the pipeable inventory.

| Topology | Policy | Operator |
| --- | --- | --- |
| Flattening | concurrency.switch | switchAll |
| Dynamic Expansion + Flattening | concurrency.switch | switchMap |
| Buffering | boundary.time | bufferTime |
| Windowing | boundary.time | windowTime |
| Feedback | lifetime.error + lifetime.reconnect | retry |
| Transformation (pass-through) | observation.finalize | finalize |
| Transformation | protocol.encode | materialize |

## Verification

Run `node verify.mjs`. This checks coverage and policy references against the checked-in inventory. The inventory was extracted from the tagged [subpath exports](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/operators/index.ts) and [root exports](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/index.ts) and compared programmatically during authoring. This is inventory validation, not an implementation or behavioral equivalence test.

## Related projects

- [rxjs-tdt](https://github.com/hansschenker/rxjs-tdt) — typed structures.
- [rxjs-type-notation](https://github.com/hansschenker/rxjs-type-notation) — Cω types.
- [rxjs-formal-way](https://github.com/hansschenker/rxjs-formal-way) — formal operator semantics.
- [rxjs-fp](https://github.com/hansschenker/rxjs-fp) — functional implementation.
- [rxjs-top-down-teaching](https://github.com/hansschenker/rxjs-top-down-teaching) — workflow-first teaching.

## Contributors and attribution

- Hans Schenker — original idea, architectural intuition, teaching direction.
- OpenAI ChatGPT (GPT-6.2) — AI-assisted classification, policy taxonomy, documentation and inventory validation.

This is project-level attribution, not a claim that the AI owns a GitHub account or legal authorship.
