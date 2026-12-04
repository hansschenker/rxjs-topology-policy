# Complete operator atlas — RxJS 7.8.2

Created by Hans Schenker with the help of OpenAI ChatGPT (GPT-6.2).

**114/114 public pipeable names classified.** Scope: named function exports of the [operators subpath](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/operators/index.ts) and the Operators section of the [root index](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/index.ts). Type-only exports and static root functions with the same name are excluded from the pipeable root inventory. Legacy names remain included. See [atlas.json](atlas.json).

Primary topology first; subsequent patterns describe meaningful internal structure. A Combination can involve control signals; Dynamic Expansion can describe dynamically selected control streams rather than emitted inner Observables. Distribution may describe execution or selective routing. Policies listed are applicable possibilities, not always simultaneously enabled. Configuration includes selectors, predicates, counts, schedulers, initial values, optional behaviors and defaults.

| Operator | Topology (primary first) | Qualified policies | Behavior |
| --- | --- | --- | --- |
| `audit` | Transformation + Dynamic Expansion | `timing.audit`, `boundary.when` | Start duration on a value; release latest on duration next. |
| `auditTime` | Transformation | `timing.audit`, `boundary.time` | Audit using a scheduled duration. |
| `buffer` | Buffering + Combination | `boundary.signal` | Emit and replace array on closing signal; flush on source completion. |
| `bufferCount` | Buffering | `boundary.count` | Open/close arrays by count; optional start interval. |
| `bufferTime` | Buffering | `boundary.time`, `boundary.count` | Time boundaries; optional creation interval, max size and scheduler. |
| `bufferToggle` | Buffering + Dynamic Expansion + Combination | `boundary.toggle` | Open on signal; close each buffer using its closing selector. |
| `bufferWhen` | Buffering + Dynamic Expansion | `boundary.when` | Close/reopen arrays via successive closing selectors. |
| `catchError` | Transformation + Dynamic Expansion + Flattening | `lifetime.error`, `recovery.replace` | On error select replacement or rethrow; can return caught source. |
| `combineAll` | Flattening + Combination | `coordination.collectInputs`, `coordination.latest` | Alias of combineLatestAll. |
| `combineLatest` | Combination | `coordination.latest` | Legacy pipeable latest combination; root name is static. |
| `combineLatestAll` | Flattening + Combination | `coordination.collectInputs`, `coordination.latest` | Collect inners until outer completes; then combine latest values. |
| `combineLatestWith` | Combination | `coordination.latest` | Emit latest tuple when any input emits, once all have emitted. |
| `concat` | Combination | `coordination.concat` | Legacy pipeable sequential combination; root name is static. |
| `concatAll` | Flattening | `concurrency.concat` | Queue inner descriptions and connect one at a time. |
| `concatMap` | Dynamic Expansion + Flattening | `concurrency.concat` | Queue outer values; project when capacity available; connect serially. |
| `concatMapTo` | Dynamic Expansion + Flattening | `concurrency.concat`, `value.project` | Constant-inner concatMap variant. |
| `concatWith` | Combination | `coordination.concat` | Connect to fixed inputs sequentially after successful completion. |
| `connect` | Distribution + Transformation | `sharing.broadcast`, `sharing.scoped` | Subscribe selector result before connecting one shared source. |
| `count` | Transformation | `value.aggregate`, `boundary.completion` | Emit count of values or predicate matches on completion. |
| `debounce` | Transformation + Dynamic Expansion | `timing.debounce`, `boundary.when` | Replace duration per value; emit latest on duration next; flush on completion. |
| `debounceTime` | Transformation | `timing.debounce`, `boundary.time` | Quiet-period debounce; flush on completion. |
| `defaultIfEmpty` | Transformation | `lifetime.empty`, `lifetime.complete`, `value.supplement` | Emit default if source completes without next. |
| `delay` | Transformation + Dynamic Expansion + Flattening | `timing.delay`, `boundary.time`, `concurrency.merge` | Delay values by time/date using scheduler; source error not delayed by delay itself. |
| `delayWhen` | Transformation + Dynamic Expansion + Flattening | `timing.delay`, `boundary.when`, `concurrency.merge` | Release value on duration next, not duration completion alone in v7; optional subscription delay. |
| `dematerialize` | Transformation | `protocol.decode` | Interpret notification values as next/error/complete signals. |
| `distinct` | Transformation | `value.deduplicate`, `value.historyAll`, `boundary.signal` | Track seen keys; optional flush signal clears history. |
| `distinctUntilChanged` | Transformation | `value.deduplicate`, `value.historyLast` | Compare key against last emitted key; comparator and selector optional. |
| `distinctUntilKeyChanged` | Transformation | `value.deduplicate`, `value.historyLast` | Adjacent deduplication using property and optional comparator. |
| `elementAt` | Transformation | `lifetime.head`, `lifetime.count`, `lifetime.take`, `lifetime.shortCircuit`, `recovery.fail` | Emit indexed value; complete early; optional default or error. |
| `endWith` | Combination + Production | `coordination.concat`, `value.supplement`, `lifetime.complete` | Append configured values on successful completion. |
| `every` | Transformation | `value.quantify`, `lifetime.predicate`, `lifetime.shortCircuit` | False on first predicate failure; true on successful completion otherwise. |
| `exhaust` | Flattening | `concurrency.exhaust` | Alias of exhaustAll. |
| `exhaustAll` | Flattening | `concurrency.exhaust` | Ignore inner descriptions while an inner is active. |
| `exhaustMap` | Dynamic Expansion + Flattening | `concurrency.exhaust` | Ignore outer values while busy; do not invoke their projections. |
| `expand` | Feedback + Dynamic Expansion + Flattening | `concurrency.merge`, `value.project` | Recursively project and forward source/inner values; concurrency bound optional. |
| `filter` | Transformation | `value.select` | Forward predicate matches; index available. |
| `finalize` | Transformation | `observation.finalize` | Run cleanup on completion, error or unsubscription. |
| `find` | Transformation | `value.select`, `lifetime.predicate`, `lifetime.shortCircuit`, `lifetime.empty` | Emit first match or undefined if none. |
| `findIndex` | Transformation | `value.select`, `lifetime.predicate`, `lifetime.shortCircuit`, `lifetime.empty` | Emit first matching index or -1 if none. |
| `first` | Transformation | `value.select`, `lifetime.head`, `lifetime.shortCircuit`, `lifetime.empty`, `recovery.fail` | First value/match; default or EmptyError if absent. |
| `flatMap` | Dynamic Expansion + Flattening | `concurrency.merge` | Alias of mergeMap, not a generic policy-taking flatMap. |
| `groupBy` | Windowing + Distribution | `boundary.key`, `value.project`, `sharing.broadcast` | Emit keyed groups; configurable element/duration/connector; groups multicast. |
| `ignoreElements` | Transformation | `value.suppress` | Suppress next; forward terminal signals. |
| `isEmpty` | Transformation | `value.quantify`, `lifetime.empty`, `lifetime.shortCircuit` | False on first next; true on empty completion. |
| `last` | Transformation | `value.select`, `lifetime.tail`, `lifetime.complete`, `lifetime.empty`, `recovery.fail` | Last value/match on completion; default or EmptyError. |
| `map` | Transformation | `value.project` | Project each value and index; Observable-valued projection describes inner streams. |
| `mapTo` | Transformation | `value.project` | Constant projection. |
| `materialize` | Transformation | `protocol.encode` | Reify next/error/complete; terminal notification value followed by completion. |
| `max` | Transformation | `value.aggregate`, `boundary.completion` | Maximum via comparator; empty completes without value. |
| `merge` | Combination | `coordination.merge` | Legacy pipeable concurrent combination; root name is static. |
| `mergeAll` | Flattening | `concurrency.merge` | Connect concurrently to inners; queue when at limit. |
| `mergeMap` | Dynamic Expansion + Flattening | `concurrency.merge` | Project and connect; queue outer values at capacity. |
| `mergeMapTo` | Dynamic Expansion + Flattening | `concurrency.merge`, `value.project` | Constant-inner mergeMap with optional concurrency. |
| `mergeScan` | Transformation + Dynamic Expansion + Flattening | `value.accumulate`, `concurrency.merge` | Project using state/input; inner outputs update state; optional concurrency. |
| `mergeWith` | Combination | `coordination.merge` | Forward concurrent fixed-source values as they arrive. |
| `min` | Transformation | `value.aggregate`, `boundary.completion` | Minimum via comparator; empty completes without value. |
| `multicast` | Distribution | `sharing.broadcast`, `sharing.manual`, `sharing.scoped` | Subject or factory; connectable or selector-scoped overload. |
| `observeOn` | Transformation | `scheduling.notification` | Schedule next/error/complete delivery with optional delay. |
| `onErrorResumeNext` | Combination | `coordination.concat`, `recovery.resume` | Legacy pipeable alias of onErrorResumeNextWith; root name is static. |
| `onErrorResumeNextWith` | Combination | `coordination.concat`, `recovery.resume` | Continue to next source on completion or error; suppress prior errors. |
| `pairwise` | Transformation | `value.accumulate`, `value.historyLast` | Emit previous/current pair starting at second value. |
| `partition` | Distribution + Transformation | `value.select` | Return complementary filtered Observables; cold upstream may execute independently. |
| `pluck` | Transformation | `value.project` | Nested property projection; legacy map specialization. |
| `publish` | Distribution | `sharing.broadcast`, `sharing.manual`, `sharing.scoped` | Subject-based connectable or selector-scoped sharing. |
| `publishBehavior` | Distribution | `sharing.broadcast`, `sharing.current`, `sharing.manual` | Connectable with initial/current BehaviorSubject value. |
| `publishLast` | Distribution | `sharing.broadcast`, `sharing.last`, `sharing.manual` | AsyncSubject-based connectable; final value on completion. |
| `publishReplay` | Distribution | `sharing.broadcast`, `sharing.replay`, `sharing.manual`, `sharing.scoped` | ReplaySubject-based sharing; history bounds and optional selector. |
| `race` | Combination | `coordination.race` | Legacy pipeable race; root name is static. |
| `raceWith` | Combination | `coordination.race` | First next wins; cancel others; early terminal signal can terminate race. |
| `reduce` | Transformation | `value.accumulate`, `value.aggregate`, `boundary.completion` | Fold; emit final state on completion; seed governs empty behavior. |
| `refCount` | Distribution | `sharing.refCount` | Connect at first consumer; disconnect when last leaves. |
| `repeat` | Feedback + Transformation | `lifetime.complete`, `lifetime.reconnect`, `lifetime.count`, `timing.delay` | Reconnect on completion; configurable count and delay. |
| `repeatWhen` | Feedback + Transformation + Dynamic Expansion | `lifetime.complete`, `lifetime.reconnect`, `lifetime.signal` | Completion feeds notifier; reconnect on notifier next; terminal signals govern lifetime. |
| `retry` | Feedback + Transformation | `lifetime.error`, `lifetime.reconnect`, `lifetime.count`, `timing.delay` | Reconnect on error; retry count, delay and resetOnSuccess configurable. |
| `retryWhen` | Feedback + Transformation + Dynamic Expansion | `lifetime.error`, `lifetime.reconnect`, `lifetime.signal` | Error feeds notifier; reconnect on notifier next; notifier terminals govern lifetime. |
| `sample` | Transformation + Combination | `timing.sample`, `boundary.signal` | Emit latest unsampled source value on notifier next. |
| `sampleTime` | Transformation | `timing.sample`, `boundary.time` | Sample on periodic scheduler ticks. |
| `scan` | Transformation | `value.accumulate` | Emit evolving state after processing inputs; optional seed. |
| `sequenceEqual` | Combination + Transformation | `coordination.zip`, `value.compare`, `lifetime.shortCircuit`, `lifetime.complete` | Compare by position; false on mismatch or differing length, true if equal. |
| `share` | Distribution | `sharing.broadcast`, `sharing.refCount`, `sharing.reset` | Share via connector; configurable reset on error/complete/refCount zero. |
| `shareReplay` | Distribution | `sharing.broadcast`, `sharing.replay`, `sharing.refCount`, `sharing.reset` | Retain history; optional refCount; reset on error but not successful completion. |
| `single` | Transformation | `value.select`, `lifetime.exactlyOne`, `lifetime.predicate`, `lifetime.complete`, `recovery.fail` | Require exactly one matching value; error on empty/no match/multiple. |
| `skip` | Transformation | `lifetime.skip`, `lifetime.head`, `lifetime.count` | Suppress first N. |
| `skipLast` | Transformation | `lifetime.skip`, `lifetime.tail`, `lifetime.count` | Hold N pending values and emit earlier ones; discard final N. |
| `skipUntil` | Transformation + Combination | `lifetime.skip`, `lifetime.signal` | Suppress until notifier next; completion alone does not open gate. |
| `skipWhile` | Transformation | `lifetime.skip`, `lifetime.predicate` | Suppress while predicate true; forward all after first false. |
| `startWith` | Combination + Production | `coordination.concat`, `value.supplement` | Emit configured values before connecting to source. |
| `subscribeOn` | Transformation | `scheduling.connection` | Schedule source connection, optionally delayed. |
| `switchAll` | Flattening | `concurrency.switch` | Unsubscribe prior inner and connect latest. |
| `switchMap` | Dynamic Expansion + Flattening | `concurrency.switch` | Cancel previous inner, then project/connect latest outer value. |
| `switchMapTo` | Dynamic Expansion + Flattening | `concurrency.switch`, `value.project` | Constant-inner switchMap variant. |
| `switchScan` | Transformation + Dynamic Expansion + Flattening | `value.accumulate`, `concurrency.switch` | Project using state/input; replace prior inner; outputs update state. |
| `take` | Transformation | `lifetime.take`, `lifetime.head`, `lifetime.count`, `lifetime.shortCircuit` | Forward first N and complete; zero does not connect to source. |
| `takeLast` | Transformation | `lifetime.take`, `lifetime.tail`, `lifetime.count`, `lifetime.complete` | Retain last N and release on successful completion. |
| `takeUntil` | Transformation + Combination | `lifetime.take`, `lifetime.signal`, `lifetime.shortCircuit` | Complete on notifier next; notifier completion alone does not stop. |
| `takeWhile` | Transformation | `lifetime.take`, `lifetime.predicate`, `lifetime.shortCircuit` | Complete on predicate failure; inclusive option. |
| `tap` | Transformation | `observation.next`, `observation.error`, `observation.complete`, `observation.subscribe`, `observation.unsubscribe`, `observation.finalize` | Optional observation hooks; intended pass-through; callback effects can alter behavior. |
| `throttle` | Transformation + Dynamic Expansion | `timing.throttle`, `boundary.when` | Duration selector gates values; leading/trailing options. |
| `throttleTime` | Transformation | `timing.throttle`, `boundary.time` | Scheduled throttling; leading/trailing options. |
| `throwIfEmpty` | Transformation | `lifetime.empty`, `lifetime.complete`, `recovery.fail` | Replace empty completion with error from factory. |
| `timeInterval` | Transformation | `timing.elapsed`, `value.annotate` | Attach elapsed time from connection or previous value. |
| `timeout` | Transformation + Dynamic Expansion + Flattening | `timing.deadline`, `recovery.fail`, `recovery.replace` | First/each deadline; cancel timed-out source, error or select fallback. |
| `timeoutWith` | Transformation + Dynamic Expansion + Flattening | `timing.deadline`, `recovery.replace` | Legacy timeout with configured replacement. |
| `timestamp` | Transformation | `timing.clock`, `value.annotate` | Attach clock reading per value. |
| `toArray` | Buffering | `boundary.completion` | Collect all values, emit array (even empty) on successful completion. |
| `window` | Windowing + Combination | `boundary.signal` | Open initial window; close/reopen on boundary signal. |
| `windowCount` | Windowing | `boundary.count` | Open/close inner streams by count; optional start interval. |
| `windowTime` | Windowing | `boundary.time`, `boundary.count` | Scheduled windows; optional creation interval and maximum size. |
| `windowToggle` | Windowing + Dynamic Expansion + Combination | `boundary.toggle` | Open on signal; close each window via selector. |
| `windowWhen` | Windowing + Dynamic Expansion | `boundary.when` | Close/reopen windows with fresh closing selector. |
| `withLatestFrom` | Combination | `coordination.primaryLatest` | Primary next emits after each auxiliary has emitted. |
| `zip` | Combination | `coordination.zip` | Legacy pipeable zip; root name is static. |
| `zipAll` | Flattening + Combination | `coordination.collectInputs`, `coordination.zip` | Collect inners until outer completes, then zip by position. |
| `zipWith` | Combination | `coordination.zip` | Pair fixed inputs by position; finish when no more tuple possible. |

## Coverage

- Root only: onErrorResumeNextWith.
- Subpath only: combineLatest, concat, merge, onErrorResumeNext, partition, race, zip.
- Direct aliases: combineAll → combineLatestAll; exhaust → exhaustAll; flatMap → mergeMap; legacy pipeable onErrorResumeNext → onErrorResumeNextWith.
- Deprecated wrappers and specializations retain separate rows. This is not a verified deprecation inventory.
- Zero missing, extra or duplicate names. Zero unknown policy references.

## Policy vocabulary

Count distinct family-qualified choices, not rows, overloads, aliases or parameter values. Identically spelled choices in different families may have different semantics.

| Family | Used choices | Count |
| --- | --- | ---: |
| boundary | completion, count, key, signal, time, toggle, when | 7 |
| concurrency | concat, exhaust, merge, switch | 4 |
| coordination | collectInputs, concat, latest, merge, primaryLatest, race, zip | 7 |
| lifetime | complete, count, empty, error, exactlyOne, head, predicate, reconnect, shortCircuit, signal, skip, tail, take | 13 |
| observation | complete, error, finalize, next, subscribe, unsubscribe | 6 |
| protocol | decode, encode | 2 |
| recovery | fail, replace, resume | 3 |
| scheduling | connection, notification | 2 |
| sharing | broadcast, current, last, manual, refCount, replay, reset, scoped | 8 |
| timing | audit, clock, deadline, debounce, delay, elapsed, sample, throttle | 8 |
| value | accumulate, aggregate, annotate, compare, deduplicate, historyAll, historyLast, project, quantify, select, supplement, suppress | 12 |
| **Total** | | **72** |

The 10 topologies plus 72 qualified choices produce 82 named concepts under this counting convention. The 66 unqualified labels do not constitute the same number of distinct behaviors. The source family and unused finalValues policy are relevant to the separate static API inventory.

## Policy dictionary

### value

| Qualified choice | Meaning |
| --- | --- |
| `value.project` | Compute new values using a function or constant. |
| `value.select` | Select matching values, properties or positions. |
| `value.accumulate` | Maintain evolving state. |
| `value.aggregate` | Summarize a sequence. |
| `value.deduplicate` | Suppress repeated keys/values. |
| `value.historyAll` | Remember all seen keys until reset. |
| `value.historyLast` | Remember the latest relevant value/key. |
| `value.compare` | Compare values or sequences. |
| `value.quantify` | Evaluate a logical property. |
| `value.supplement` | Introduce configured values. |
| `value.suppress` | Suppress ordinary values, retain lifecycle. |
| `value.annotate` | Attach metadata. |

### coordination

| Qualified choice | Meaning |
| --- | --- |
| `coordination.merge` | Forward concurrent fixed inputs. |
| `coordination.concat` | Connect to fixed inputs serially. |
| `coordination.latest` | Coordinate latest values of all inputs. |
| `coordination.primaryLatest` | Emit on primary input with latest auxiliary values. |
| `coordination.zip` | Match inputs by ordinal position. |
| `coordination.race` | Select winning input and cancel others. |
| `coordination.finalValues` | Combine final values after successful completion. |
| `coordination.collectInputs` | Collect inner descriptions until outer completion before connecting. |

### boundary

| Qualified choice | Meaning |
| --- | --- |
| `boundary.count` | Group boundary determined by count. |
| `boundary.time` | Group or duration boundary determined by time. |
| `boundary.signal` | Boundary determined by a signal. |
| `boundary.toggle` | Opening signal plus per-group closing selector. |
| `boundary.when` | Fresh duration or closing selector. |
| `boundary.key` | Route by key. |
| `boundary.completion` | Use source completion as group/aggregation boundary. |

### concurrency

| Qualified choice | Meaning |
| --- | --- |
| `concurrency.merge` | Overlap inner execution, optionally bounded. |
| `concurrency.switch` | Replace and unsubscribe previous inner. |
| `concurrency.concat` | Queue work and execute serially. |
| `concurrency.exhaust` | Ignore incoming work while busy. |

### timing

| Qualified choice | Meaning |
| --- | --- |
| `timing.delay` | Delay release until time or duration signal. |
| `timing.debounce` | Release latest pending value after quietness. |
| `timing.throttle` | Limit forwarding during a duration. |
| `timing.audit` | Release latest value when duration started by a value ends. |
| `timing.sample` | Release latest unsampled value on sampling signal. |
| `timing.deadline` | Enforce time limits for emissions. |
| `timing.elapsed` | Measure time since subscription or prior value. |
| `timing.clock` | Read current clock. |

### scheduling

| Qualified choice | Meaning |
| --- | --- |
| `scheduling.connection` | Schedule upstream connection. |
| `scheduling.notification` | Schedule downstream notification delivery. |

### lifetime

| Qualified choice | Meaning |
| --- | --- |
| `lifetime.take` | Forward a bounded/guarded portion. |
| `lifetime.skip` | Suppress a bounded/guarded portion. |
| `lifetime.head` | Measure or select from beginning. |
| `lifetime.tail` | Measure or select relative to end. |
| `lifetime.count` | Use count/index as limit or trigger. |
| `lifetime.predicate` | Use value predicate as guard. |
| `lifetime.signal` | Use control signal as guard/trigger. |
| `lifetime.complete` | Act on successful completion. |
| `lifetime.error` | Act on failure. |
| `lifetime.reconnect` | Open new connection after terminal event. |
| `lifetime.empty` | Act when no applicable values exist. |
| `lifetime.exactlyOne` | Require exactly one matching value. |
| `lifetime.shortCircuit` | Terminate once result determined. |

### sharing

| Qualified choice | Meaning |
| --- | --- |
| `sharing.broadcast` | Distribute one execution to consumers. |
| `sharing.current` | Expose current/initial value. |
| `sharing.replay` | Replay retained history. |
| `sharing.last` | Expose final value on completion. |
| `sharing.manual` | Connect explicitly. |
| `sharing.refCount` | Govern connection by subscriber count. |
| `sharing.scoped` | Share within selector-controlled scope. |
| `sharing.reset` | Control reset of connector/connection. |

### recovery

| Qualified choice | Meaning |
| --- | --- |
| `recovery.replace` | Select replacement source after failure or timeout. |
| `recovery.resume` | Continue with next source after termination or failure. |
| `recovery.fail` | Produce error when contract violated. |

### observation

| Qualified choice | Meaning |
| --- | --- |
| `observation.next` | Observe next. |
| `observation.error` | Observe error. |
| `observation.complete` | Observe complete. |
| `observation.subscribe` | Observe connection opening. |
| `observation.unsubscribe` | Observe explicit/early cancellation. |
| `observation.finalize` | Observe finalization for any termination reason. |

### protocol

| Qualified choice | Meaning |
| --- | --- |
| `protocol.encode` | Turn next/error/complete into values. |
| `protocol.decode` | Interpret notification values as protocol signals. |

### source

| Qualified choice | Meaning |
| --- | --- |
| `source.value` | Produce specified values. |
| `source.sequence` | Generate/adapt a sequence. |
| `source.event` | Produce from external events. |
| `source.timer` | Produce via time and scheduling. |
| `source.factory` | Create source at connection time. |
| `source.conditional` | Choose source at connection time. |
| `source.resource` | Tie resource to connection lifetime. |
| `source.empty` | Complete without values. |
| `source.never` | Remain silent without terminating. |
| `source.error` | Terminate with error. |
| `source.callback` | Adapt callback protocol. |
| `source.adapt` | Convert external input into Observable. |

## Verification limits

This verifies named-export coverage and classification references. The individual semantic classifications are a first analytical version, not a formal minimality proof or an independently executed behavioral conformance suite. Consult upstream operator implementations and tests for precise completion, error, subscription and scheduler edge cases.
