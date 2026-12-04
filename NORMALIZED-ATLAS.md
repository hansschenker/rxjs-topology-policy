# M02 — Normalized operator atlas

Created by Hans Schenker with the help of OpenAI ChatGPT (GPT-6.2).

All 114 public pipeable names from M01. This is a projected index of normalized terms, not a complete executable policy program. Preserve the original recipes in [NORMALIZATION.md](NORMALIZATION.md) and configuration/contract in [ATLAS.md](ATLAS.md). [Machine-readable profiles](normalization.json) retain recipe references and import paths.

| Operator | TDT patterns | Normalized terms | Discriminating detail (M01 contract sketch) |
| --- | --- | --- | --- |
| `audit` | Transformation + Dynamic Expansion | `action.connect`, `action.disconnect`, `action.emit`, `action.project`, `action.reset`, `admission.exhaust`, `control.signal`, `event.next`, `memory.latest` | Start duration on a value; release latest on duration next. |
| `auditTime` | Transformation | `action.connect`, `action.disconnect`, `action.emit`, `action.reset`, `action.schedule`, `admission.exhaust`, `control.signal`, `control.time`, `event.next`, `memory.latest` | Audit using a scheduled duration. |
| `buffer` | Buffering + Combination | `action.reset`, `control.signal`, `event.next` | Emit and replace array on closing signal; flush on source completion. |
| `bufferCount` | Buffering | `action.reset`, `control.count`, `event.next` | Open/close arrays by count; optional start interval. |
| `bufferTime` | Buffering | `action.reset`, `action.schedule`, `control.count`, `control.time`, `event.next` | Time boundaries; optional creation interval, max size and scheduler. |
| `bufferToggle` | Buffering + Dynamic Expansion + Combination | `action.connect`, `action.disconnect`, `action.project`, `control.signal`, `event.next`, `memory.all` | Open on signal; close each buffer using its closing selector. |
| `bufferWhen` | Buffering + Dynamic Expansion | `action.connect`, `action.disconnect`, `action.project`, `action.reset`, `control.signal`, `event.next` | Close/reopen arrays via successive closing selectors. |
| `catchError` | Transformation + Dynamic Expansion + Flattening | `action.connect`, `action.disconnect`, `action.project`, `event.error` | On error select replacement or rethrow; can return caught source. |
| `combineAll` | Flattening + Combination | `action.connect`, `action.emit`, `control.predicate`, `event.complete`, `event.next`, `memory.all`, `memory.latest` | Alias of combineLatestAll. |
| `combineLatest` | Combination | `action.emit`, `control.predicate`, `event.next`, `memory.latest` | Legacy pipeable latest combination; root name is static. |
| `combineLatestAll` | Flattening + Combination | `action.connect`, `action.emit`, `control.predicate`, `event.complete`, `event.next`, `memory.all`, `memory.latest` | Collect inners until outer completes; then combine latest values. |
| `combineLatestWith` | Combination | `action.emit`, `control.predicate`, `event.next`, `memory.latest` | Emit latest tuple when any input emits, once all have emitted. |
| `concat` | Combination | `action.connect`, `admission.concat`, `event.complete`, `memory.fifo` | Legacy pipeable sequential combination; root name is static. |
| `concatAll` | Flattening | `action.connect`, `admission.concat`, `event.complete`, `memory.fifo` | Queue inner descriptions and connect one at a time. |
| `concatMap` | Dynamic Expansion + Flattening | `action.connect`, `admission.concat`, `event.complete`, `memory.fifo` | Queue outer values; project when capacity available; connect serially. |
| `concatMapTo` | Dynamic Expansion + Flattening | `action.connect`, `action.project`, `admission.concat`, `event.complete`, `memory.fifo` | Constant-inner concatMap variant. |
| `concatWith` | Combination | `action.connect`, `admission.concat`, `event.complete`, `memory.fifo` | Connect to fixed inputs sequentially after successful completion. |
| `connect` | Distribution + Transformation | `action.connect`, `action.disconnect`, `action.project`, `action.route`, `event.complete`, `event.error`, `event.next`, `event.subscribe` | Subscribe selector result before connecting one shared source. |
| `count` | Transformation | `action.emit`, `event.complete`, `memory.fold` | Emit count of values or predicate matches on completion. |
| `debounce` | Transformation + Dynamic Expansion | `action.connect`, `action.disconnect`, `action.emit`, `action.project`, `action.reset`, `admission.switch`, `control.signal`, `event.complete`, `event.next`, `memory.latest` | Replace duration per value; emit latest on duration next; flush on completion. |
| `debounceTime` | Transformation | `action.connect`, `action.disconnect`, `action.emit`, `action.reset`, `action.schedule`, `admission.switch`, `control.signal`, `control.time`, `event.complete`, `event.next`, `memory.latest` | Quiet-period debounce; flush on completion. |
| `defaultIfEmpty` | Transformation | `action.emit`, `control.count`, `control.predicate`, `event.complete` | Emit default if source completes without next. |
| `delay` | Transformation + Dynamic Expansion + Flattening | `action.connect`, `action.disconnect`, `action.emit`, `action.reset`, `action.schedule`, `admission.merge`, `control.count`, `control.signal`, `control.time`, `event.complete`, `event.next`, `memory.fifo` | Delay values by time/date using scheduler; source error not delayed by delay itself. |
| `delayWhen` | Transformation + Dynamic Expansion + Flattening | `action.connect`, `action.disconnect`, `action.emit`, `action.project`, `action.reset`, `admission.merge`, `control.count`, `control.signal`, `event.complete`, `event.next`, `memory.fifo` | Release value on duration next, not duration completion alone in v7; optional subscription delay. |
| `dematerialize` | Transformation | `action.emit`, `representation.decode` | Interpret notification values as next/error/complete signals. |
| `distinct` | Transformation | `action.emit`, `action.reset`, `control.predicate`, `control.signal`, `event.next`, `memory.all` | Track seen keys; optional flush signal clears history. |
| `distinctUntilChanged` | Transformation | `action.emit`, `control.predicate`, `memory.latest` | Compare key against last emitted key; comparator and selector optional. |
| `distinctUntilKeyChanged` | Transformation | `action.emit`, `control.predicate`, `memory.latest` | Adjacent deduplication using property and optional comparator. |
| `elementAt` | Transformation | `action.disconnect`, `action.emit`, `control.count`, `control.predicate`, `event.error` | Emit indexed value; complete early; optional default or error. |
| `endWith` | Combination + Production | `action.connect`, `action.emit`, `admission.concat`, `event.complete`, `memory.fifo` | Append configured values on successful completion. |
| `every` | Transformation | `action.disconnect`, `action.emit`, `control.predicate`, `memory.fold` | False on first predicate failure; true on successful completion otherwise. |
| `exhaust` | Flattening | `action.connect`, `admission.exhaust`, `event.complete` | Alias of exhaustAll. |
| `exhaustAll` | Flattening | `action.connect`, `admission.exhaust`, `event.complete` | Ignore inner descriptions while an inner is active. |
| `exhaustMap` | Dynamic Expansion + Flattening | `action.connect`, `admission.exhaust`, `event.complete` | Ignore outer values while busy; do not invoke their projections. |
| `expand` | Feedback + Dynamic Expansion + Flattening | `action.connect`, `action.project`, `admission.merge`, `control.count`, `event.complete`, `memory.fifo` | Recursively project and forward source/inner values; concurrency bound optional. |
| `filter` | Transformation | `action.emit`, `control.predicate` | Forward predicate matches; index available. |
| `finalize` | Transformation | `action.observe`, `event.finalize` | Run cleanup on completion, error or unsubscription. |
| `find` | Transformation | `action.disconnect`, `action.emit`, `control.count`, `control.predicate` | Emit first match or undefined if none. |
| `findIndex` | Transformation | `action.disconnect`, `action.emit`, `control.count`, `control.predicate` | Emit first matching index or -1 if none. |
| `first` | Transformation | `action.disconnect`, `action.emit`, `control.count`, `control.predicate`, `event.error` | First value/match; default or EmptyError if absent. |
| `flatMap` | Dynamic Expansion + Flattening | `action.connect`, `admission.merge`, `control.count`, `event.complete`, `memory.fifo` | Alias of mergeMap, not a generic policy-taking flatMap. |
| `groupBy` | Windowing + Distribution | `action.project`, `action.route`, `event.complete`, `event.error`, `event.next`, `memory.all` | Emit keyed groups; configurable element/duration/connector; groups multicast. |
| `ignoreElements` | Transformation | `action.emit`, `event.complete`, `event.error`, `event.next` | Suppress next; forward terminal signals. |
| `isEmpty` | Transformation | `action.disconnect`, `action.emit`, `control.count`, `control.predicate`, `memory.fold` | False on first next; true on empty completion. |
| `last` | Transformation | `action.emit`, `control.count`, `control.predicate`, `event.complete`, `event.error`, `memory.fifo` | Last value/match on completion; default or EmptyError. |
| `map` | Transformation | `action.project` | Project each value and index; Observable-valued projection describes inner streams. |
| `mapTo` | Transformation | `action.project` | Constant projection. |
| `materialize` | Transformation | `action.emit`, `event.complete`, `event.error`, `event.next`, `representation.encode` | Reify next/error/complete; terminal notification value followed by completion. |
| `max` | Transformation | `action.emit`, `event.complete`, `memory.fold` | Maximum via comparator; empty completes without value. |
| `merge` | Combination | `action.connect`, `action.emit`, `admission.merge` | Legacy pipeable concurrent combination; root name is static. |
| `mergeAll` | Flattening | `action.connect`, `admission.merge`, `control.count`, `event.complete`, `memory.fifo` | Connect concurrently to inners; queue when at limit. |
| `mergeMap` | Dynamic Expansion + Flattening | `action.connect`, `admission.merge`, `control.count`, `event.complete`, `memory.fifo` | Project and connect; queue outer values at capacity. |
| `mergeMapTo` | Dynamic Expansion + Flattening | `action.connect`, `action.project`, `admission.merge`, `control.count`, `event.complete`, `memory.fifo` | Constant-inner mergeMap with optional concurrency. |
| `mergeScan` | Transformation + Dynamic Expansion + Flattening | `action.connect`, `action.project`, `admission.merge`, `control.count`, `event.complete`, `event.next`, `memory.fifo`, `memory.fold` | Project using state/input; inner outputs update state; optional concurrency. |
| `mergeWith` | Combination | `action.connect`, `action.emit`, `admission.merge` | Forward concurrent fixed-source values as they arrive. |
| `min` | Transformation | `action.emit`, `event.complete`, `memory.fold` | Minimum via comparator; empty completes without value. |
| `multicast` | Distribution | `action.connect`, `action.disconnect`, `action.project`, `action.route`, `control.signal`, `event.complete`, `event.error`, `event.next`, `event.subscribe` | Subject or factory; connectable or selector-scoped overload. |
| `observeOn` | Transformation | `action.emit`, `action.schedule` | Schedule next/error/complete delivery with optional delay. |
| `onErrorResumeNext` | Combination | `action.connect`, `admission.concat`, `event.complete`, `event.error`, `memory.fifo` | Legacy pipeable alias of onErrorResumeNextWith; root name is static. |
| `onErrorResumeNextWith` | Combination | `action.connect`, `admission.concat`, `event.complete`, `event.error`, `memory.fifo` | Continue to next source on completion or error; suppress prior errors. |
| `pairwise` | Transformation | `action.project`, `event.next`, `memory.fold`, `memory.latest` | Emit previous/current pair starting at second value. |
| `partition` | Distribution + Transformation | `action.emit`, `control.predicate` | Return complementary filtered Observables; cold upstream may execute independently. |
| `pluck` | Transformation | `action.project` | Nested property projection; legacy map specialization. |
| `publish` | Distribution | `action.connect`, `action.disconnect`, `action.project`, `action.route`, `control.signal`, `event.complete`, `event.error`, `event.next`, `event.subscribe` | Subject-based connectable or selector-scoped sharing. |
| `publishBehavior` | Distribution | `action.connect`, `action.disconnect`, `action.emit`, `action.route`, `control.signal`, `event.complete`, `event.error`, `event.next`, `event.subscribe`, `memory.latest` | Connectable with initial/current BehaviorSubject value. |
| `publishLast` | Distribution | `action.connect`, `action.disconnect`, `action.emit`, `action.route`, `control.signal`, `event.complete`, `event.error`, `event.next`, `memory.latest` | AsyncSubject-based connectable; final value on completion. |
| `publishReplay` | Distribution | `action.connect`, `action.disconnect`, `action.emit`, `action.project`, `action.route`, `control.count`, `control.signal`, `control.time`, `event.complete`, `event.error`, `event.next`, `event.subscribe`, `memory.all` | ReplaySubject-based sharing; history bounds and optional selector. |
| `race` | Combination | `action.disconnect`, `action.emit`, `admission.exhaust`, `event.next` | Legacy pipeable race; root name is static. |
| `raceWith` | Combination | `action.disconnect`, `action.emit`, `admission.exhaust`, `event.next` | First next wins; cancel others; early terminal signal can terminate race. |
| `reduce` | Transformation | `action.emit`, `action.project`, `event.complete`, `event.next`, `memory.fold` | Fold; emit final state on completion; seed governs empty behavior. |
| `refCount` | Distribution | `action.connect`, `action.disconnect`, `control.count`, `event.finalize`, `event.subscribe` | Connect at first consumer; disconnect when last leaves. |
| `repeat` | Feedback + Transformation | `action.connect`, `action.disconnect`, `action.emit`, `admission.merge`, `control.count`, `control.signal`, `event.complete`, `event.next` | Reconnect on completion; configurable count and delay. |
| `repeatWhen` | Feedback + Transformation + Dynamic Expansion | `action.connect`, `action.disconnect`, `control.signal`, `event.complete`, `event.next` | Completion feeds notifier; reconnect on notifier next; terminal signals govern lifetime. |
| `retry` | Feedback + Transformation | `action.connect`, `action.disconnect`, `action.emit`, `admission.merge`, `control.count`, `control.signal`, `event.error`, `event.next` | Reconnect on error; retry count, delay and resetOnSuccess configurable. |
| `retryWhen` | Feedback + Transformation + Dynamic Expansion | `action.connect`, `action.disconnect`, `control.signal`, `event.error`, `event.next` | Error feeds notifier; reconnect on notifier next; notifier terminals govern lifetime. |
| `sample` | Transformation + Combination | `action.emit`, `action.reset`, `control.signal`, `event.next`, `memory.latest` | Emit latest unsampled source value on notifier next. |
| `sampleTime` | Transformation | `action.emit`, `action.reset`, `action.schedule`, `control.signal`, `control.time`, `event.next`, `memory.latest` | Sample on periodic scheduler ticks. |
| `scan` | Transformation | `action.project`, `event.next`, `memory.fold` | Emit evolving state after processing inputs; optional seed. |
| `sequenceEqual` | Combination + Transformation | `action.disconnect`, `action.emit`, `action.project`, `control.count`, `control.predicate`, `event.complete`, `event.next`, `memory.fifo` | Compare by position; false on mismatch or differing length, true if equal. |
| `share` | Distribution | `action.connect`, `action.disconnect`, `action.reset`, `action.route`, `control.count`, `control.signal`, `event.complete`, `event.error`, `event.finalize`, `event.next`, `event.subscribe` | Share via connector; configurable reset on error/complete/refCount zero. |
| `shareReplay` | Distribution | `action.connect`, `action.disconnect`, `action.emit`, `action.reset`, `action.route`, `control.count`, `control.signal`, `control.time`, `event.complete`, `event.error`, `event.finalize`, `event.next`, `event.subscribe`, `memory.all` | Retain history; optional refCount; reset on error but not successful completion. |
| `single` | Transformation | `action.emit`, `control.count`, `control.predicate`, `event.complete`, `event.error` | Require exactly one matching value; error on empty/no match/multiple. |
| `skip` | Transformation | `action.emit`, `control.count`, `control.predicate` | Suppress first N. |
| `skipLast` | Transformation | `action.emit`, `control.count`, `control.predicate`, `event.complete`, `memory.fifo` | Hold N pending values and emit earlier ones; discard final N. |
| `skipUntil` | Transformation + Combination | `action.emit`, `control.predicate`, `control.signal`, `event.next` | Suppress until notifier next; completion alone does not open gate. |
| `skipWhile` | Transformation | `action.emit`, `control.predicate` | Suppress while predicate true; forward all after first false. |
| `startWith` | Combination + Production | `action.connect`, `action.emit`, `admission.concat`, `event.complete`, `memory.fifo` | Emit configured values before connecting to source. |
| `subscribeOn` | Transformation | `action.connect`, `action.schedule` | Schedule source connection, optionally delayed. |
| `switchAll` | Flattening | `action.connect`, `action.disconnect`, `admission.switch` | Unsubscribe prior inner and connect latest. |
| `switchMap` | Dynamic Expansion + Flattening | `action.connect`, `action.disconnect`, `admission.switch` | Cancel previous inner, then project/connect latest outer value. |
| `switchMapTo` | Dynamic Expansion + Flattening | `action.connect`, `action.disconnect`, `action.project`, `admission.switch` | Constant-inner switchMap variant. |
| `switchScan` | Transformation + Dynamic Expansion + Flattening | `action.connect`, `action.disconnect`, `action.project`, `admission.switch`, `event.next`, `memory.fold` | Project using state/input; replace prior inner; outputs update state. |
| `take` | Transformation | `action.disconnect`, `action.emit`, `control.count`, `control.predicate` | Forward first N and complete; zero does not connect to source. |
| `takeLast` | Transformation | `action.disconnect`, `action.emit`, `control.count`, `control.predicate`, `event.complete`, `memory.fifo` | Retain last N and release on successful completion. |
| `takeUntil` | Transformation + Combination | `action.disconnect`, `action.emit`, `control.predicate`, `control.signal`, `event.next` | Complete on notifier next; notifier completion alone does not stop. |
| `takeWhile` | Transformation | `action.disconnect`, `action.emit`, `control.predicate` | Complete on predicate failure; inclusive option. |
| `tap` | Transformation | `action.observe`, `event.complete`, `event.error`, `event.finalize`, `event.next`, `event.subscribe`, `event.unsubscribe` | Optional observation hooks; intended pass-through; callback effects can alter behavior. |
| `throttle` | Transformation + Dynamic Expansion | `action.connect`, `action.disconnect`, `action.emit`, `action.project`, `action.reset`, `admission.exhaust`, `control.signal`, `event.next`, `memory.latest` | Duration selector gates values; leading/trailing options. |
| `throttleTime` | Transformation | `action.connect`, `action.emit`, `action.reset`, `action.schedule`, `admission.exhaust`, `control.signal`, `control.time`, `event.next`, `memory.latest` | Scheduled throttling; leading/trailing options. |
| `throwIfEmpty` | Transformation | `action.emit`, `control.count`, `control.predicate`, `event.complete`, `event.error` | Replace empty completion with error from factory. |
| `timeInterval` | Transformation | `action.project`, `memory.latest`, `representation.clock` | Attach elapsed time from connection or previous value. |
| `timeout` | Transformation + Dynamic Expansion + Flattening | `action.connect`, `action.disconnect`, `action.emit`, `action.project`, `action.schedule`, `admission.switch`, `control.time`, `event.error` | First/each deadline; cancel timed-out source, error or select fallback. |
| `timeoutWith` | Transformation + Dynamic Expansion + Flattening | `action.connect`, `action.disconnect`, `action.emit`, `action.project`, `action.schedule`, `admission.switch`, `control.time`, `event.error` | Legacy timeout with configured replacement. |
| `timestamp` | Transformation | `action.project`, `representation.clock` | Attach clock reading per value. |
| `toArray` | Buffering | `action.emit`, `event.complete` | Collect all values, emit array (even empty) on successful completion. |
| `window` | Windowing + Combination | `action.reset`, `control.signal`, `event.next` | Open initial window; close/reopen on boundary signal. |
| `windowCount` | Windowing | `action.reset`, `control.count`, `event.next` | Open/close inner streams by count; optional start interval. |
| `windowTime` | Windowing | `action.reset`, `action.schedule`, `control.count`, `control.time`, `event.next` | Scheduled windows; optional creation interval and maximum size. |
| `windowToggle` | Windowing + Dynamic Expansion + Combination | `action.connect`, `action.disconnect`, `action.project`, `control.signal`, `event.next`, `memory.all` | Open on signal; close each window via selector. |
| `windowWhen` | Windowing + Dynamic Expansion | `action.connect`, `action.disconnect`, `action.project`, `action.reset`, `control.signal`, `event.next` | Close/reopen windows with fresh closing selector. |
| `withLatestFrom` | Combination | `action.emit`, `control.predicate`, `event.next`, `memory.latest` | Primary next emits after each auxiliary has emitted. |
| `zip` | Combination | `action.emit`, `control.count`, `event.next`, `memory.fifo` | Legacy pipeable zip; root name is static. |
| `zipAll` | Flattening + Combination | `action.connect`, `action.emit`, `control.count`, `event.complete`, `event.next`, `memory.all`, `memory.fifo` | Collect inners until outer completes, then zip by position. |
| `zipWith` | Combination | `action.emit`, `control.count`, `event.next`, `memory.fifo` | Pair fixed inputs by position; finish when no more tuple possible. |

## Original signature collision groups

These operators already share the same ordered topology list and unordered M01 policy set. They may be aliases or parameterized variations; the shared signature is not proof of semantic equivalence.

- `combineAll`, `combineLatestAll`
- `combineLatest`, `combineLatestWith`
- `concat`, `concatWith`
- `count`, `max`, `min`
- `distinctUntilChanged`, `distinctUntilKeyChanged`
- `exhaust`, `exhaustAll`
- `find`, `findIndex`
- `flatMap`, `mergeMap`
- `map`, `mapTo`, `pluck`
- `merge`, `mergeWith`
- `multicast`, `publish`
- `onErrorResumeNext`, `onErrorResumeNextWith`
- `race`, `raceWith`
- `zip`, `zipWith`
