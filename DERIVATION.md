# Derivation principles

Created by Hans Schenker with the help of OpenAI ChatGPT (GPT-6.2).

**Typed Topology + Policies + Configuration → Operator description.** Subscription opens an execution. Topology describes stream ports, types, internal connection patterns and cycles; policies specify behavior; configuration supplies values, user functions, control streams, limits and clocks. Connection, cancellation and sharing remain explicit.

## 1. One topology, four flattening policies

Cω: (T*)* → T*. External 1 → 1; internal dynamic fan-in.

```typescript
type FlattenPolicy = 'merge' | 'switch' | 'concat' | 'exhaust';
type EffectPolicy = FlattenPolicy;
```

| Policy | Flattening | Expansion + flattening | Execution |
| --- | --- | --- | --- |
| merge | mergeAll | mergeMap | Allow overlap, subject to capacity |
| switch | switchAll | switchMap | Cancel previous inner |
| concat | concatAll | concatMap | Queue |
| exhaust | exhaustAll | exhaustMap | Ignore while busy |

```typescript
import {
  mergeAll, switchAll, concatAll, exhaustAll,
  mergeMap, switchMap, concatMap, exhaustMap,
  type Observable, type OperatorFunction
} from 'rxjs';

type FlattenPolicy = 'merge' | 'switch' | 'concat' | 'exhaust';

const flatten = <T>(policy: FlattenPolicy):
  OperatorFunction<Observable<T>, T> => {
  switch (policy) {
    case 'merge': return mergeAll();
    case 'switch': return switchAll();
    case 'concat': return concatAll();
    case 'exhaust': return exhaustAll();
  }
};

const flatMapWith = <T, R>(
  project: (value: T) => Observable<R>,
  policy: FlattenPolicy
): OperatorFunction<T, R> => {
  switch (policy) {
    case 'merge': return mergeMap(project);
    case 'switch': return switchMap(project);
    case 'concat': return concatMap(project);
    case 'exhaust': return exhaustMap(project);
  }
};
```

Illustrative subset, not full parity: merge concurrency, ObservableInput, index parameters and deprecated overloads need additional support. The policy dispatch is eager construction of a description, not eager execution. RxJS already uses flatMap as a legacy mergeMap alias, so flatMapWith avoids a naming collision. Unsubscription requests teardown; external work only stops if the producer implements cancellation. In particular, concatMap and bounded mergeMap may delay projection until capacity is available, while exhaustMap skips projection for ignored values. A naive map(f) + flatten(policy) can change side effects, timing and errors.

## 2. One boundary family, two topologies

| Boundary | T* → [T]* | T* → (T*)* |
| --- | --- | --- |
| signal | buffer | window |
| count | bufferCount | windowCount |
| time | bufferTime | windowTime |
| toggle | bufferToggle | windowToggle |
| when | bufferWhen | windowWhen |

Buffer emits arrays; window emits live substreams. Closing, completion, errors, overlap/gaps and subscription timing must be specified per operator. A count/time/signal discriminated union is a useful API design, not an assumption of identical semantics.

## 3. Shared reconnection policy

| Trigger | Reconnection | Operator |
| --- | --- | --- |
| error | count/delay | retry |
| complete | count/delay | repeat |
| error | notifier | retryWhen |
| complete | notifier | repeatWhen |

These are lifecycle feedback cycles, not value recurrence. Retry count counts retries; repeat count counts total executions. Notifier factory lifetimes, reset and terminal behavior need precise contracts. catchError is recovery via dynamic replacement, not unconditional reconnect.

## 4. Inspect or transform the protocol

tap is a pass-through topology with observation side effects; finalize observes teardown. Callbacks may throw or mutate, so pass-through is an intention rather than unrestricted equivalence.

materialize and dematerialize are protocol representation transformations: materialize reifies next/error/complete as values; dematerialize interprets them. Subscription and unsubscription are not materialized by RxJS.

## 5. Business workflow → structure → policy

A shopping-cart inventory query chooses Dynamic Expansion + Flattening with concurrency.switch for freshness. Save-order effects choose concurrency.concat for ordering. Rendering consumes the state stream. Shared scan state needs an explicit distribution/replay and connection lifetime policy. Select and deduplicate feedback triggers to avoid accidental loops.

## 6. Verification roadmap

Inventory coverage is the first milestone. Next: specify valid policy combinations per topology, factor overlapping concepts, distinguish required versus optional policies and configurations, write Mealy transitions and temporal obligations, and test derived implementations against RxJS 7.8.2 under virtual time. Only then claim parity or a minimized policy vocabulary. Some operators are compositions rather than instances of a single topology. A catalogue alone is not an algebra; composition laws and equivalence criteria are separate research work.
