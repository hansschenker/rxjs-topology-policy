# M05 — RxJS Policy Compiler

Created by Hans Schenker with the help of OpenAI ChatGPT (GPT-6.2).

**Implementation milestone · RxJS 7.8.2 · 4 December 2026**

> From Typed Topology to Policy to Executable Operator.

## 1. Architecture

```mermaid
flowchart TD
  A["Business workflow"] --> B["Topology and policy choices + operands"]
  B --> C["M03 grammar validator"]
  C --> D["Policy compiler: select adapter"]
  D --> E["Observable description / routing / source / sink"]
  E --> F["RxJS 7.8.2 execution on connection"]
```

The class-free compiler translates validated, named grammar cases into RxJS 7.8.2 public APIs. It is an adapter compiler, not a new stream interpreter. It deliberately does not rewrite fused higher-order operators into map plus flatten, and does not rely on unproven M04 algebraic laws. M04 now documents conditional algebraic laws; the compiler still avoids automatic rewrites.

All 127 M03 cases (111 operator cases plus 16 source/sink cases) have compiler dispatch coverage; this also covers the 114 public pipeable-name profiles through their 120 profile-to-case references. Aliases share adapters; the grammar and existing atlas are unchanged.

The 39-term teaching vocabulary of M02 is unchanged. Grammar families and adapter cases are derived constructions, not additional primitive policies.

## 2. Two entry points

```javascript
import { of } from 'rxjs';
import { effect, bufferWith, operator } from './src/index.mjs';

const result$ = of(1, 2, 3).pipe(
  effect(n => of(n * 10), 'switch'),
  bufferWith({ kind: 'count', size: 2 })
);

const state$ = of(1, 2, 3).pipe(
  operator('fold', { mode: 'running', reduction: 'custom' }, {
    reducer: (state, value) => state + value,
    seed: 0
  })
);

// No connection has been opened yet.
result$.subscribe(console.log);
state$.subscribe(console.log);
```

Convenience functions use the same grammar-based compiler, not a second implementation. Use the dynamic API for any declared grammar case.

| Function | Responsibility |
| --- | --- |
| describePolicy(family, choices, operands) | Build and validate symbolic M03 recipe, inferring topology/signature/owner. Operand values are not evaluated. |
| compileRecipe(recipe, bindings) | Validate recipe, resolve symbolic references from record or Map, validate runtime operand shapes, compile adapter. |
| compilePolicy(family, choices, operands) | Describe and compile in one call. |
| operator(family, choices, operands) | Require ordinary Observable-to-Observable result; return its apply function. |
| flatten(policy, options) | Flatten pre-existing inner descriptions. |
| flatMapWith(project, policy, options) / effect | Fused expansion + flattening, function first. |
| bufferWith / windowWith | Group by shared boundary vocabulary; preserve result shape. |
| takeWith / skipWith | Select/suppress portion by count, predicate or signal. |
| reconnectWith | Reconnect on error or completion under count/delay or notifier policy. |
| observeWith / finalizeWith | Observation or teardown hook. |
| produce / consume | Explicit source and consumption boundary. |

## 3. Symbolic compilation

```javascript
const recipe = describePolicy('flatten', {
  input: 'project',
  admission: 'switch'
}, { project: searchProducts });

const compiled = compileRecipe(recipe, { project: searchProducts });
const results$ = queries$.pipe(compiled.apply);
```

Recipes retain M03's role, type-shape and owner fields. Bindings supply actual functions, values, ObservableInput sources and schedulers. A missing binding is not the same as a binding whose value is undefined. The compiler validates operand kinds and accepts only the known choices. It cannot prove callback purity or dependent value types, validate future user-function results without executing them, or prove temporal properties.

Compiled results are discriminated by **kind**: operator, connectable, routing, producer, consumer. A manual connectable adapter returns a ConnectableObservable; it is not implicitly connected. Routing returns two Observable descriptions; it is not implicit multicast. A consumer's apply opens a subscription or Promise-based consumption; compilation itself does not do so.

## 4. Four admission policies

| Policy | Description input | Fused projection | Stateful projection |
| --- | --- | --- | --- |
| merge | mergeAll | mergeMap | mergeScan |
| switch | switchAll | switchMap | switchScan |
| concat | concatAll | concatMap | not specified |
| exhaust | exhaustAll | exhaustMap | not specified |

Projection timing matters: concat queues outer values, bounded merge queues at capacity, exhaust skips projections for rejected work, switch tears down prior work before projecting latest. The native RxJS operator preserves those distinctions. Unsubscription requests teardown; actual external cancellation depends on the producer. Time is supplied by source/control/scheduler; policy does not invent time.

## 5. Configuration and adapters

The dynamic API is intentionally normalized rather than a drop-in copy of every overload. All 127 **grammar cases** have a dispatch branch, not every historical invocation signature. Optional operands are checked by grammar; optional undefined uses native default semantics where applicable. Seed/default presence is preserved. User functions keep their RxJS adapter-specific argument roles. Legacy scoped multicast/publish/publishReplay are distinct from manual connection. First/each deadline uses the normalized timeout configuration; a required fallback input is wrapped in a selector. Numeric first-deadline with fallback is supported as normalized timeout, rather than claimed as a literal timeoutWith(number) overload. Static auxiliary input arrays are explicit lists. No internal RxJS APIs are imported.

Selected boundary operand shapes:

- production.values: { values: [...] }
- production.sequence: { sequence: iterable/ObservableInput or { start, count } or { initialState, condition, iterate, resultSelector? }, scheduler? }
- production.event: { event: { target, eventName, options?, resultSelector? } or { addHandler, removeHandler?, resultSelector? } }
- production.callback: { callback: { callback, args: [...], nodeStyle?, resultSelector?, thisArg? }, scheduler? }
- production.resource: { resource: { resourceFactory, observableFactory } }
- production.conditional: { condition: () => boolean, whenTrue, whenFalse }
- production.error: { error: errorValueOrFactory } (function is treated as a factory).
- consumption.subscribe / forEach: { consumer: observerOrFunction } (forEach requires function).
- consumption.firstValue / lastValue: { options?: { defaultValue } }

The compiler is class-free, JavaScript ESM, with a TypeScript declaration surface. The dynamic symbolic compiler exposes unknown-valued outputs; the convenience functions expose typed ObservableInput and OperatorFunction signatures. Full generic inference across every dynamic grammar case is not claimed. No React or framework dependency is introduced.

## 6. Verification

```sh
npm install
npm run verify
npm run test:coverage
npm test
npm run typecheck
npm run example
```

Node.js 22+ is required for JSON import attributes. RxJS and TypeScript are pinned. The zero-dependency coverage test injects a fake backend that cannot subscribe: it checks every grammar case with required and representative optional operands, output kind and invalid inputs. The native-RxJS test suite checks subscription laziness, projection admission timing, cancellation under virtual time, group boundaries, notifier subscription order, reconnect counts, seed/default presence, sharing, manual connect, routing, protocol and source/sink behavior. Type tests check public convenience signatures. These tests are not an exhaustive independent 114-operator behavioral parity suite.

During authoring, the dispatch check was executed against all 127 cases using a fake backend, both minimal and representative optional operand forms. All 127 passed and 8 negative cases rejected. This environment has no installed RxJS package and cannot reach the npm registry, so native RxJS tests and TypeScript resolution against RxJS must run in a dependency-enabled environment (e.g. GitHub Actions). Do not treat structural validation as M06 parity. See [M04](ALGEBRA.md) and [M06](VERIFICATION.md) for the subsequent law catalogue and profile-level differential suite.

## 7. Files

- [Compiler core](src/compiler.mjs) — dependency-injected adapter selection.
- [Public API](src/index.mjs) and [TypeScript declarations](src/index.d.mts).
- [Structural dispatch tests](test/coverage.test.mjs).
- [Native RxJS execution tests](test/runtime.test.mjs), [native construction coverage for all 127 cases and all profile variants](test/native-coverage.test.mjs), and [type tests](test/types.test.mts).
- [GitHub Actions workflow](.github/workflows/verify.yml) — verifies the atlas, dispatch, native runtime, types and example on Node.js 22. It supports manual workflow dispatch.
- [Shopping-cart example](examples/shopping-cart.mjs).
- [Package](package.json) and [TypeScript configuration](tsconfig.json).

M05 establishes a working implementation design and full structural dispatch coverage; M06 establishes verified behavioral fidelity under actual execution.
