# M03 — Operator grammar profiles

Created by Hans Schenker with the help of OpenAI ChatGPT (GPT-6.2).

Every M01 export name is linked to at least one legal grammar case. The symbolic profiles preserve M01/M02 information and the original behavior sketches. See [GRAMMAR.md](GRAMMAR.md) for the full case rules, operands and ownership. The 114-name count includes legacy aliases and partition's unary-to-tuple export.

| Operator | Grammar case(s) | TDT patterns | M01 behavior |
| --- | --- | --- | --- |
| `audit` | `timing/control=selector/mode=audit` | Transformation + Dynamic Expansion | Start duration on a value; release latest on duration next. |
| `auditTime` | `timing/control=time/mode=audit` | Transformation | Audit using a scheduled duration. |
| `buffer` | `group/boundary=signal/output=buffer` | Buffering + Combination | Emit and replace array on closing signal; flush on source completion. |
| `bufferCount` | `group/boundary=count/output=buffer` | Buffering | Open/close arrays by count; optional start interval. |
| `bufferTime` | `group/boundary=time/output=buffer` | Buffering | Time boundaries; optional creation interval, max size and scheduler. |
| `bufferToggle` | `group/boundary=toggle/output=buffer` | Buffering + Dynamic Expansion + Combination | Open on signal; close each buffer using its closing selector. |
| `bufferWhen` | `group/boundary=when/output=buffer` | Buffering + Dynamic Expansion | Close/reopen arrays via successive closing selectors. |
| `catchError` | `recovery/action=replace/trigger=error` | Transformation + Dynamic Expansion + Flattening | On error select replacement or rethrow; can return caught source. |
| `combineAll` | `coordinate/inputs=collected/mode=latest` | Flattening + Combination | Alias of combineLatestAll. |
| `combineLatest` | `coordinate/inputs=fixed/mode=latest` | Combination | Legacy pipeable latest combination; root name is static. |
| `combineLatestAll` | `coordinate/inputs=collected/mode=latest` | Flattening + Combination | Collect inners until outer completes; then combine latest values. |
| `combineLatestWith` | `coordinate/inputs=fixed/mode=latest` | Combination | Emit latest tuple when any input emits, once all have emitted. |
| `concat` | `coordinate/inputs=fixed/mode=concat` | Combination | Legacy pipeable sequential combination; root name is static. |
| `concatAll` | `flatten/admission=concat/input=description` | Flattening | Queue inner descriptions and connect one at a time. |
| `concatMap` | `flatten/admission=concat/input=project` | Dynamic Expansion + Flattening | Queue outer values; project when capacity available; connect serially. |
| `concatMapTo` | `flatten/admission=concat/input=constant` | Dynamic Expansion + Flattening | Constant-inner concatMap variant. |
| `concatWith` | `coordinate/inputs=fixed/mode=concat` | Combination | Connect to fixed inputs sequentially after successful completion. |
| `connect` | `distribution/connector=factory/mode=scoped` | Distribution + Transformation | Subscribe selector result before connecting one shared source. |
| `count` | `fold/mode=final/reduction=count` | Transformation | Emit count of values or predicate matches on completion. |
| `debounce` | `timing/control=selector/mode=debounce` | Transformation + Dynamic Expansion | Replace duration per value; emit latest on duration next; flush on completion. |
| `debounceTime` | `timing/control=time/mode=debounce` | Transformation | Quiet-period debounce; flush on completion. |
| `defaultIfEmpty` | `query/mode=empty/result=default` | Transformation | Emit default if source completes without next. |
| `delay` | `timing/control=time/mode=delay` | Transformation + Dynamic Expansion + Flattening | Delay values by time/date using scheduler; source error not delayed by delay itself. |
| `delayWhen` | `timing/control=selector/mode=delay` | Transformation + Dynamic Expansion + Flattening | Release value on duration next, not duration completion alone in v7; optional subscription delay. |
| `dematerialize` | `protocol/direction=decode` | Transformation | Interpret notification values as next/error/complete signals. |
| `distinct` | `history/key=selector/retention=all` | Transformation | Track seen keys; optional flush signal clears history. |
| `distinctUntilChanged` | `history/key=selector/retention=latest` | Transformation | Compare key against last emitted key; comparator and selector optional. |
| `distinctUntilKeyChanged` | `history/key=property/retention=latest` | Transformation | Adjacent deduplication using property and optional comparator. |
| `elementAt` | `query/mode=position/result=value` | Transformation | Emit indexed value; complete early; optional default or error. |
| `endWith` | `supplement/position=after` | Combination + Production | Append configured values on successful completion. |
| `every` | `query/mode=allMatch/result=boolean` | Transformation | False on first predicate failure; true on successful completion otherwise. |
| `exhaust` | `flatten/admission=exhaust/input=description` | Flattening | Alias of exhaustAll. |
| `exhaustAll` | `flatten/admission=exhaust/input=description` | Flattening | Ignore inner descriptions while an inner is active. |
| `exhaustMap` | `flatten/admission=exhaust/input=project` | Dynamic Expansion + Flattening | Ignore outer values while busy; do not invoke their projections. |
| `expand` | `feedback/admission=merge/mode=recursive` | Feedback + Dynamic Expansion + Flattening | Recursively project and forward source/inner values; concurrency bound optional. |
| `filter` | `select/mode=matching` | Transformation | Forward predicate matches; index available. |
| `finalize` | `observe/event=finalize` | Transformation | Run cleanup on completion, error or unsubscription. |
| `find` | `query/mode=firstMatch/result=value` | Transformation | Emit first match or undefined if none. |
| `findIndex` | `query/mode=firstMatch/result=index` | Transformation | Emit first matching index or -1 if none. |
| `first` | `query/mode=first/result=value` | Transformation | First value/match; default or EmptyError if absent. |
| `flatMap` | `flatten/admission=merge/input=project` | Dynamic Expansion + Flattening | Alias of mergeMap, not a generic policy-taking flatMap. |
| `groupBy` | `group/boundary=key/output=window` | Windowing + Distribution | Emit keyed groups; configurable element/duration/connector; groups multicast. |
| `ignoreElements` | `query/mode=suppress/result=none` | Transformation | Suppress next; forward terminal signals. |
| `isEmpty` | `query/mode=empty/result=boolean` | Transformation | False on first next; true on empty completion. |
| `last` | `query/mode=last/result=value` | Transformation | Last value/match on completion; default or EmptyError. |
| `map` | `project/form=function` | Transformation | Project each value and index; Observable-valued projection describes inner streams. |
| `mapTo` | `project/form=constant` | Transformation | Constant projection. |
| `materialize` | `protocol/direction=encode` | Transformation | Reify next/error/complete; terminal notification value followed by completion. |
| `max` | `fold/mode=final/reduction=maximum` | Transformation | Maximum via comparator; empty completes without value. |
| `merge` | `coordinate/inputs=fixed/mode=merge` | Combination | Legacy pipeable concurrent combination; root name is static. |
| `mergeAll` | `flatten/admission=merge/input=description` | Flattening | Connect concurrently to inners; queue when at limit. |
| `mergeMap` | `flatten/admission=merge/input=project` | Dynamic Expansion + Flattening | Project and connect; queue outer values at capacity. |
| `mergeMapTo` | `flatten/admission=merge/input=constant` | Dynamic Expansion + Flattening | Constant-inner mergeMap with optional concurrency. |
| `mergeScan` | `flatten/admission=merge/input=state` | Transformation + Dynamic Expansion + Flattening | Project using state/input; inner outputs update state; optional concurrency. |
| `mergeWith` | `coordinate/inputs=fixed/mode=merge` | Combination | Forward concurrent fixed-source values as they arrive. |
| `min` | `fold/mode=final/reduction=minimum` | Transformation | Minimum via comparator; empty completes without value. |
| `multicast` | `distribution/connector=custom/mode=manual`; `distribution/connector=custom/mode=legacyScoped` | Distribution | Subject or factory; connectable or selector-scoped overload. |
| `observeOn` | `schedule/target=notification` | Transformation | Schedule next/error/complete delivery with optional delay. |
| `onErrorResumeNext` | `recovery/action=advance/trigger=terminal` | Combination | Legacy pipeable alias of onErrorResumeNextWith; root name is static. |
| `onErrorResumeNextWith` | `recovery/action=advance/trigger=terminal` | Combination | Continue to next source on completion or error; suppress prior errors. |
| `pairwise` | `fold/mode=running/reduction=pair` | Transformation | Emit previous/current pair starting at second value. |
| `partition` | `routing/mode=complement` | Distribution + Transformation | Return complementary filtered Observables; cold upstream may execute independently. |
| `pluck` | `project/form=path` | Transformation | Nested property projection; legacy map specialization. |
| `publish` | `distribution/connector=subject/mode=manual`; `distribution/connector=subject/mode=legacyScoped` | Distribution | Subject-based connectable or selector-scoped sharing. |
| `publishBehavior` | `distribution/connector=current/mode=manual` | Distribution | Connectable with initial/current BehaviorSubject value. |
| `publishLast` | `distribution/connector=last/mode=manual` | Distribution | AsyncSubject-based connectable; final value on completion. |
| `publishReplay` | `distribution/connector=replay/mode=manual`; `distribution/connector=replay/mode=legacyScoped` | Distribution | ReplaySubject-based sharing; history bounds and optional selector. |
| `race` | `coordinate/inputs=fixed/mode=race` | Combination | Legacy pipeable race; root name is static. |
| `raceWith` | `coordinate/inputs=fixed/mode=race` | Combination | First next wins; cancel others; early terminal signal can terminate race. |
| `reduce` | `fold/mode=final/reduction=custom` | Transformation | Fold; emit final state on completion; seed governs empty behavior. |
| `refCount` | `distribution/connector=existing/mode=refCount` | Distribution | Connect at first consumer; disconnect when last leaves. |
| `repeat` | `reconnect/control=budget/trigger=complete` | Feedback + Transformation | Reconnect on completion; configurable count and delay. |
| `repeatWhen` | `reconnect/control=notifier/trigger=complete` | Feedback + Transformation + Dynamic Expansion | Completion feeds notifier; reconnect on notifier next; terminal signals govern lifetime. |
| `retry` | `reconnect/control=budget/trigger=error` | Feedback + Transformation | Reconnect on error; retry count, delay and resetOnSuccess configurable. |
| `retryWhen` | `reconnect/control=notifier/trigger=error` | Feedback + Transformation + Dynamic Expansion | Error feeds notifier; reconnect on notifier next; notifier terminals govern lifetime. |
| `sample` | `timing/control=signal/mode=sample` | Transformation + Combination | Emit latest unsampled source value on notifier next. |
| `sampleTime` | `timing/control=time/mode=sample` | Transformation | Sample on periodic scheduler ticks. |
| `scan` | `fold/mode=running/reduction=custom` | Transformation | Emit evolving state after processing inputs; optional seed. |
| `sequenceEqual` | `coordinate/inputs=fixed/mode=compareSequence` | Combination + Transformation | Compare by position; false on mismatch or differing length, true if equal. |
| `share` | `distribution/connector=factory/mode=automatic` | Distribution | Share via connector; configurable reset on error/complete/refCount zero. |
| `shareReplay` | `distribution/connector=replay/mode=automatic` | Distribution | Retain history; optional refCount; reset on error but not successful completion. |
| `single` | `query/mode=unique/result=value` | Transformation | Require exactly one matching value; error on empty/no match/multiple. |
| `skip` | `gate/direction=skip/position=head` | Transformation | Suppress first N. |
| `skipLast` | `gate/direction=skip/position=tail` | Transformation | Hold N pending values and emit earlier ones; discard final N. |
| `skipUntil` | `gate/direction=skip/position=signal` | Transformation + Combination | Suppress until notifier next; completion alone does not open gate. |
| `skipWhile` | `gate/direction=skip/position=predicate` | Transformation | Suppress while predicate true; forward all after first false. |
| `startWith` | `supplement/position=before` | Combination + Production | Emit configured values before connecting to source. |
| `subscribeOn` | `schedule/target=connection` | Transformation | Schedule source connection, optionally delayed. |
| `switchAll` | `flatten/admission=switch/input=description` | Flattening | Unsubscribe prior inner and connect latest. |
| `switchMap` | `flatten/admission=switch/input=project` | Dynamic Expansion + Flattening | Cancel previous inner, then project/connect latest outer value. |
| `switchMapTo` | `flatten/admission=switch/input=constant` | Dynamic Expansion + Flattening | Constant-inner switchMap variant. |
| `switchScan` | `flatten/admission=switch/input=state` | Transformation + Dynamic Expansion + Flattening | Project using state/input; replace prior inner; outputs update state. |
| `take` | `gate/direction=take/position=head` | Transformation | Forward first N and complete; zero does not connect to source. |
| `takeLast` | `gate/direction=take/position=tail` | Transformation | Retain last N and release on successful completion. |
| `takeUntil` | `gate/direction=take/position=signal` | Transformation + Combination | Complete on notifier next; notifier completion alone does not stop. |
| `takeWhile` | `gate/direction=take/position=predicate` | Transformation | Complete on predicate failure; inclusive option. |
| `tap` | `observe/event=selected` | Transformation | Optional observation hooks; intended pass-through; callback effects can alter behavior. |
| `throttle` | `timing/control=selector/mode=throttle` | Transformation + Dynamic Expansion | Duration selector gates values; leading/trailing options. |
| `throttleTime` | `timing/control=time/mode=throttle` | Transformation | Scheduled throttling; leading/trailing options. |
| `throwIfEmpty` | `query/mode=empty/result=error` | Transformation | Replace empty completion with error from factory. |
| `timeInterval` | `clock/measurement=elapsed` | Transformation | Attach elapsed time from connection or previous value. |
| `timeout` | `deadline/deadline=first/fallback=optional`; `deadline/deadline=each/fallback=optional`; `deadline/deadline=both/fallback=optional` | Transformation + Dynamic Expansion + Flattening | First/each deadline; cancel timed-out source, error or select fallback. |
| `timeoutWith` | `deadline/deadline=first/fallback=required`; `deadline/deadline=each/fallback=required` | Transformation + Dynamic Expansion + Flattening | Legacy timeout with configured replacement. |
| `timestamp` | `clock/measurement=absolute` | Transformation | Attach clock reading per value. |
| `toArray` | `group/boundary=completion/output=buffer` | Buffering | Collect all values, emit array (even empty) on successful completion. |
| `window` | `group/boundary=signal/output=window` | Windowing + Combination | Open initial window; close/reopen on boundary signal. |
| `windowCount` | `group/boundary=count/output=window` | Windowing | Open/close inner streams by count; optional start interval. |
| `windowTime` | `group/boundary=time/output=window` | Windowing | Scheduled windows; optional creation interval and maximum size. |
| `windowToggle` | `group/boundary=toggle/output=window` | Windowing + Dynamic Expansion + Combination | Open on signal; close each window via selector. |
| `windowWhen` | `group/boundary=when/output=window` | Windowing + Dynamic Expansion | Close/reopen windows with fresh closing selector. |
| `withLatestFrom` | `coordinate/inputs=fixed/mode=primaryLatest` | Combination | Primary next emits after each auxiliary has emitted. |
| `zip` | `coordinate/inputs=fixed/mode=zip` | Combination | Legacy pipeable zip; root name is static. |
| `zipAll` | `coordinate/inputs=collected/mode=zip` | Flattening + Combination | Collect inners until outer completes, then zip by position. |
| `zipWith` | `coordinate/inputs=fixed/mode=zip` | Combination | Pair fixed inputs by position; finish when no more tuple possible. |

The [machine-readable grammar](grammar.json) contains the complete case definitions, symbolic recipes, normalized-term references and validation fixtures. Profiles do not claim every deprecated overload is modeled literally; scoped/manual legacy variants and deadline variants are represented where required to distinguish port/owner shape.
