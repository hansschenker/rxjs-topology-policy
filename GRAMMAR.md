# M03 — Topology and Policy Grammar

Created by Hans Schenker with the help of OpenAI ChatGPT (GPT-6.2).

**RxJS 7.8.2 · 4 December 2026**

> M01: Atlas. M02: Vocabulary. M03: Grammar.

## 1. Objective and scope

A normalized term set alone cannot distinguish operators. M03 binds the same 29 M02 terms to roles, topology signatures, legal choices, required and optional operands, connection ownership, ordered event-rule sketches and terminal/teardown contracts.

```mermaid
flowchart TD
 T["Typed topology and port roles"] --> G["Grammar: family and legal choices"]
 V["M02 normalized terms"] --> G
 G --> C["Configuration + ownership"]
 C --> R["Configured operator description"]
 R --> E["Connection opens execution"]
```

| Metric | Result |
| --- | ---: |
| Structural patterns | 10 |
| Normalized building blocks (unchanged) | 29 |
| Grammar families | 23 (21 operator, 2 API boundary) |
| Legal grammar cases | 127 (111 operator, 16 API boundary) |
| Public pipeable export-name profiles | 114 |
| Profile-to-case references | 120 |
| Positive/negative structural fixtures | 7 / 16 |

These grammar families, axes and cases are *derived constructions*, not additional primitive policy names; do not add them to the M02 count of 39. The grammar is a closed first version for the M01 inventory, not all expressible RxJS workflows. A rejected combination is outside this specification, not a proof of impossibility.

## 2. The grammar

A symbolic recipe contains:

```text
Recipe := Family × LegalChoices(Family)
        × TypedTopology × PortSignature × Owner
        × RequiredOperands × OptionalOperands

ExecutionContract := Roles × OrderedEventRules
                   × TerminalRule × TeardownRule
```

The case determines the topology list, port signature, owner, operands, allowed policy recipe references and normalized vocabulary. The validator requires a unique case, checks symbolic operand kinds and role/port/owner compatibility. It does not evaluate user functions, perform TypeScript inference, check numeric edge semantics, or execute a stream.

An operand is a symbolic typed reference, for example `{ kind: "predicate", ref: "isValid" }`. A literal value, including undefined, is distinct from omission at an actual adapter boundary. The generated [grammar-types.ts](grammar-types.ts) expresses the same closed union at the symbolic AST level; it is not the exact public RxJS overload surface. Optional legacy operands can apply only to particular adapters; see the original source. Named variants describe normalized configuration, not positional arguments.

## 3. Grammar families and their topology constraints

| `project` | Transformation | 3 | Operator grammar |
| `select` | Transformation | 1 | Operator grammar |
| `gate` | Transformation, Combination | 8 | Operator grammar |
| `query` | Transformation | 11 | Operator grammar |
| `fold` | Transformation | 6 | Operator grammar |
| `history` | Transformation | 3 | Operator grammar |
| `supplement` | Combination, Production | 2 | Operator grammar |
| `coordinate` | Combination, Flattening, Transformation | 9 | Operator grammar |
| `flatten` | Flattening, Dynamic Expansion, Transformation | 13 | Operator grammar |
| `feedback` | Feedback, Dynamic Expansion, Flattening | 1 | Operator grammar |
| `group` | Buffering, Combination, Dynamic Expansion, Windowing, Distribution | 12 | Operator grammar |
| `timing` | Transformation, Dynamic Expansion, Combination, Flattening | 10 | Operator grammar |
| `reconnect` | Feedback, Transformation, Dynamic Expansion | 4 | Operator grammar |
| `recovery` | Transformation, Dynamic Expansion, Flattening, Combination | 2 | Operator grammar |
| `deadline` | Transformation, Dynamic Expansion, Flattening | 5 | Operator grammar |
| `distribution` | Distribution, Transformation | 12 | Operator grammar |
| `routing` | Distribution, Transformation | 1 | Operator grammar |
| `observe` | Transformation | 2 | Operator grammar |
| `protocol` | Transformation | 2 | Operator grammar |
| `schedule` | Transformation | 2 | Operator grammar |
| `clock` | Transformation | 2 | Operator grammar |
| `production` | Production | 12 | Boundary |
| `consumption` | Consumption | 4 | Boundary |

### Full case catalogue

Each row is a constructive rule for a choice tuple. The profile index references rules; it does not define them. Cω signatures illustrate shape and type variables, not concrete TypeScript inference. Static auxiliary inputs can appear in configuration while the primary port is unary. Distribution's shared output is still one returned Observable description, with dynamic consumer connections; partition returns a tuple of descriptions. Connectable input/output is distinct from an ordinary Observable.

| Legal choice tuple | TDT patterns | Port shape | Required operands | Optional operands | Owner | Case-specific behavior |
| --- | --- | --- | --- | --- | --- | --- |
| `project/form=function` | Transformation | T* → R* | `project: projection` | `thisArg: constant` | per-subscription | Evaluate projection on each source next; output type can itself be Observable. |
| `project/form=constant` | Transformation | T* → R* | `value: constant` | — | per-subscription | Emit configured constant for every source next. |
| `project/form=path` | Transformation | T* → R* | `path: path` | — | per-subscription | Read nested properties; missing path may yield undefined. |
| `select/mode=matching` | Transformation | T* → T* | `predicate: predicate` | `thisArg: constant` | per-subscription | Forward matching values; predicate index is source index. |
| `gate/direction=take/position=head` | Transformation | T* → T* | `count: count` | — | per-subscription | Count forwarded values; complete at limit, nonpositive count does not connect. |
| `gate/direction=take/position=tail` | Transformation | T* → T* | `count: count` | — | per-subscription | Retain tail until successful completion; then emit retained values. |
| `gate/direction=take/position=signal` | Transformation + Combination | T* → T* | `notifier: signal` | — | per-subscription | Connect notifier first; on notifier next complete and close source; notifier complete alone ignored. |
| `gate/direction=take/position=predicate` | Transformation | T* → T* | `predicate: predicate` | `inclusive: flag` | per-subscription | Forward while predicate true; failing value optionally emitted before complete. |
| `gate/direction=skip/position=head` | Transformation | T* → T* | `count: count` | — | per-subscription | Suppress prefix until count reached. |
| `gate/direction=skip/position=tail` | Transformation | T* → T* | `count: count` | — | per-subscription | Hold N pending values, emit older values, discard tail on completion. |
| `gate/direction=skip/position=signal` | Transformation + Combination | T* → T* | `notifier: signal` | — | per-subscription | Connect notifier first; next opens gate permanently; notifier complete alone does not open. |
| `gate/direction=skip/position=predicate` | Transformation | T* → T* | `predicate: predicate` | — | per-subscription | Suppress while predicate true; after first false, gate remains open. |
| `query/mode=firstMatch/result=value` | Transformation | T* → T* | `predicate: predicate` | `thisArg: constant` | per-subscription | Emit first match and complete; no match emits undefined. |
| `query/mode=firstMatch/result=index` | Transformation | T* → number* | `predicate: predicate` | `thisArg: constant` | per-subscription | Emit first matching index and complete; no match emits -1. |
| `query/mode=first/result=value` | Transformation | T* → T* | — | `predicate: predicate`, `defaultValue: constant` | per-subscription | Emit first applicable value and close; on empty/missing match use explicit default or EmptyError. |
| `query/mode=last/result=value` | Transformation | T* → T* | — | `predicate: predicate`, `defaultValue: constant` | per-subscription | Retain last applicable value until completion; default or EmptyError if absent. |
| `query/mode=position/result=value` | Transformation | T* → T* | `index: count` | `defaultValue: constant` | per-subscription | Emit zero-based position and complete; absent default/error; negative index is invalid upstream. |
| `query/mode=unique/result=value` | Transformation | T* → T* | — | `predicate: predicate` | per-subscription | Retain first match, fail on second, emit unique match on completion; distinguish empty and no match. |
| `query/mode=allMatch/result=boolean` | Transformation | T* → boolean* | `predicate: predicate` | `thisArg: constant` | per-subscription | On first false emit false/complete, otherwise true on completion. |
| `query/mode=empty/result=boolean` | Transformation | T* → boolean* | — | — | per-subscription | On first next emit false/complete; on empty completion true. |
| `query/mode=empty/result=default` | Transformation | T* → (T\|R)* | `defaultValue: constant` | — | per-subscription | Forward values; on empty completion emit configured default. |
| `query/mode=empty/result=error` | Transformation | T* → T* | — | `errorFactory: errorFactory` | per-subscription | Forward values; empty completion becomes configured error. |
| `query/mode=suppress/result=none` | Transformation | T* → never* | — | — | per-subscription | Suppress ordinary next values, forward terminal signals. |
| `fold/mode=running/reduction=custom` | Transformation | T* → S* | `reducer: reducer` | `seed: seed` | per-subscription | Update and emit state on each value; absent seed uses first value. |
| `fold/mode=final/reduction=custom` | Transformation | T* → S* | `reducer: reducer` | `seed: seed` | per-subscription | Update state, release only on successful completion; seed controls empty case. |
| `fold/mode=final/reduction=count` | Transformation | T* → number* | — | `predicate: predicate` | per-subscription | Count matching values, emit 0 on empty completion. |
| `fold/mode=final/reduction=minimum` | Transformation | T* → T* | — | `comparator: comparator` | per-subscription | Retain extremum using ordering comparator; empty source completes without a value. |
| `fold/mode=final/reduction=maximum` | Transformation | T* → T* | — | `comparator: comparator` | per-subscription | Retain extremum using ordering comparator; empty source completes without a value. |
| `fold/mode=running/reduction=pair` | Transformation | T* → (T×T)* | — | — | per-subscription | Remember previous, emit pair from second next onward. |
| `history/key=selector/retention=all` | Transformation | T* → T* | — | `keySelector: keySelector`, `flushes: signal` | per-subscription | Track all seen keys; optional flush next clears set; identity if no selector. |
| `history/key=selector/retention=latest` | Transformation | T* → T* | — | `comparator: comparator`, `keySelector: keySelector` | per-subscription | Compare against last emitted key, not last received; first always passes. |
| `history/key=property/retention=latest` | Transformation | T* → T* | `key: propertyKey` | `comparator: comparator` | per-subscription | Compare specified property of last emitted and new value. |
| `supplement/position=before` | Combination + Production | T* → (T\|R)* | `values: values` | `scheduler: scheduler` | per-subscription | Emit prefix before source connection; deprecated scheduler overload optional. |
| `supplement/position=after` | Combination + Production | T* → (T\|R)* | `values: values` | — | per-subscription | Connect source first; append values only on successful completion. |
| `coordinate/inputs=fixed/mode=merge` | Combination | T* × … × U* → R* | `inputs: inputs` | `concurrency: count`, `scheduler: scheduler` | per-subscription | Forward any input next; wait for all successful completions. Some optional operands are legacy-adapter-specific. |
| `coordinate/inputs=fixed/mode=concat` | Combination | T* × … × U* → R* | `inputs: inputs` | `scheduler: scheduler` | per-subscription | Connect next fixed input only after previous completes. Some optional operands are legacy-adapter-specific. |
| `coordinate/inputs=fixed/mode=latest` | Combination | T* × … × U* → R* | `inputs: inputs` | `project: combineProject` | per-subscription | After all inputs initialized, emit on any next using latest values; completion readiness follows RxJS. Some optional operands are legacy-adapter-specific. |
| `coordinate/inputs=fixed/mode=primaryLatest` | Combination | T* × … × U* → R* | `inputs: inputs` | `project: combineProject` | per-subscription | Connect auxiliaries first; emit only on primary next once every auxiliary initialized. Some optional operands are legacy-adapter-specific. |
| `coordinate/inputs=fixed/mode=zip` | Combination | T* × … × U* → R* | `inputs: inputs` | `project: combineProject` | per-subscription | Match next by ordinal position; complete once an exhausted input queue prevents another tuple. Some optional operands are legacy-adapter-specific. |
| `coordinate/inputs=fixed/mode=race` | Combination | T* × … × U* → R* | `inputs: inputs` | — | per-subscription | First next elects winner and cancels others; an earlier terminal can terminate result. Some optional operands are legacy-adapter-specific. |
| `coordinate/inputs=collected/mode=latest` | Flattening + Combination | (T*)* → R* | — | `project: combineProject` | per-subscription | Collect inner descriptions until outer completion, then coordinate; optional projection. |
| `coordinate/inputs=collected/mode=zip` | Flattening + Combination | (T*)* → R* | — | `project: combineProject` | per-subscription | Collect inner descriptions until outer completion, then coordinate; optional projection. |
| `coordinate/inputs=fixed/mode=compareSequence` | Combination + Transformation | T* × T* → boolean* | `other: input` | `comparator: comparator` | per-subscription | Compare pairwise; mismatch/length difference false and early close; equal successful completion true. |
| `flatten/admission=merge/input=description` | Flattening | (R*)* → R* | — | `concurrency: count` | per-subscription | Admit overlap; at capacity queue incoming work and defer fused projection until admission. Inner descriptions are already produced. |
| `flatten/admission=merge/input=project` | Dynamic Expansion + Flattening | T* → R* | `project: innerProject` | `concurrency: count`, `resultSelector: resultSelector` | per-subscription | Admit overlap; at capacity queue incoming work and defer fused projection until admission. |
| `flatten/admission=merge/input=constant` | Dynamic Expansion + Flattening | T* → R* | `inner: input` | `concurrency: count`, `resultSelector: resultSelector` | per-subscription | Admit overlap; at capacity queue incoming work and defer fused projection until admission. |
| `flatten/admission=merge/input=state` | Transformation + Dynamic Expansion + Flattening | T* → S* | `project: stateProject`, `seed: seed` | `concurrency: count` | per-subscription | Admit overlap; at capacity queue incoming work and defer fused projection until admission. Inner emissions update accumulator before output. |
| `flatten/admission=switch/input=description` | Flattening | (R*)* → R* | — | — | per-subscription | Cancel previous inner before invoking fused projection or connecting latest. Inner descriptions are already produced. |
| `flatten/admission=switch/input=project` | Dynamic Expansion + Flattening | T* → R* | `project: innerProject` | `resultSelector: resultSelector` | per-subscription | Cancel previous inner before invoking fused projection or connecting latest. |
| `flatten/admission=switch/input=constant` | Dynamic Expansion + Flattening | T* → R* | `inner: input` | `resultSelector: resultSelector` | per-subscription | Cancel previous inner before invoking fused projection or connecting latest. |
| `flatten/admission=switch/input=state` | Transformation + Dynamic Expansion + Flattening | T* → S* | `project: stateProject`, `seed: seed` | — | per-subscription | Cancel previous inner before invoking fused projection or connecting latest. Inner emissions update accumulator before output. |
| `flatten/admission=concat/input=description` | Flattening | (R*)* → R* | — | — | per-subscription | Queue, admit one at a time; defer fused projection until admission. Inner descriptions are already produced. |
| `flatten/admission=concat/input=project` | Dynamic Expansion + Flattening | T* → R* | `project: innerProject` | `resultSelector: resultSelector` | per-subscription | Queue, admit one at a time; defer fused projection until admission. |
| `flatten/admission=concat/input=constant` | Dynamic Expansion + Flattening | T* → R* | `inner: input` | `resultSelector: resultSelector` | per-subscription | Queue, admit one at a time; defer fused projection until admission. |
| `flatten/admission=exhaust/input=description` | Flattening | (R*)* → R* | — | — | per-subscription | Reject work while active; do not call fused projection for rejected outer values. Inner descriptions are already produced. |
| `flatten/admission=exhaust/input=project` | Dynamic Expansion + Flattening | T* → R* | `project: innerProject` | `resultSelector: resultSelector` | per-subscription | Reject work while active; do not call fused projection for rejected outer values. |
| `feedback/admission=merge/mode=recursive` | Feedback + Dynamic Expansion + Flattening | T* → T* | `project: innerProject` | `concurrency: count`, `scheduler: scheduler` | per-subscription | Recursively feed each admitted value into projection; deprecated scheduler can schedule inner admission. |
| `group/boundary=signal/output=buffer` | Buffering + Combination | T* → [T]* | `notifier: signal` | — | per-subscription | Source connects before boundary; boundary next closes/reopens; boundary complete ignored. |
| `group/boundary=count/output=buffer` | Buffering | T* → [T]* | `size: count` | `startEvery: count` | per-subscription | Count-based group openings/closings; startEvery allows overlap or gaps. |
| `group/boundary=time/output=buffer` | Buffering | T* → [T]* | `span: duration` | `creationInterval: duration`, `maxSize: count`, `scheduler: scheduler` | per-subscription | Time and optional size-based boundaries; clock supplied by scheduler; overlapping groups supported. |
| `group/boundary=toggle/output=buffer` | Buffering + Dynamic Expansion + Combination | T* → [T]* | `openings: signal`, `closing: toggleSelector` | — | per-subscription | Opening next creates group; selected closing signal closes it; group-specific completion rules apply. |
| `group/boundary=when/output=buffer` | Buffering + Dynamic Expansion | T* → [T]* | `closing: closingSelector` | — | per-subscription | Open initial buffer/closing before source; closing next replaces group; closing completion ignored. |
| `group/boundary=completion/output=buffer` | Buffering | T* → [T]* | — | — | per-subscription | One buffer until completion; emit even empty array. |
| `group/boundary=signal/output=window` | Windowing + Combination | T* → (T*)* | `notifier: signal` | — | per-subscription | Source connects before boundary; boundary next closes/reopens; boundary complete ignored. |
| `group/boundary=count/output=window` | Windowing | T* → (T*)* | `size: count` | `startEvery: count` | per-subscription | Count-based group openings/closings; startEvery allows overlap or gaps. |
| `group/boundary=time/output=window` | Windowing | T* → (T*)* | `span: duration` | `creationInterval: duration`, `maxSize: count`, `scheduler: scheduler` | per-subscription | Time and optional size-based boundaries; clock supplied by scheduler; overlapping groups supported. |
| `group/boundary=toggle/output=window` | Windowing + Dynamic Expansion + Combination | T* → (T*)* | `openings: signal`, `closing: toggleSelector` | — | per-subscription | Opening next creates group; selected closing signal closes it; group-specific completion rules apply. |
| `group/boundary=when/output=window` | Windowing + Dynamic Expansion | T* → (T*)* | `closing: closingSelector` | — | per-subscription | Open initial window/closing before source; closing next OR complete replaces window. |
| `group/boundary=key/output=window` | Windowing + Distribution | T* → GroupedObservable<K,V>* | `key: keySelector` | `element: projection`, `duration: groupDuration`, `connector: groupConnector` | group-and-outer | Keyed group registry; duration error can terminate just its group; group subscriptions may outlive outer connection. |
| `timing/control=selector/mode=audit` | Transformation + Dynamic Expansion | T* → T* | `duration: durationSelector` | — | per-subscription | Remember latest each source next; start duration only if idle; duration next emits latest; duration completion alone does not release; source completion can wait. |
| `timing/control=time/mode=audit` | Transformation | T* → T* | `duration: duration` | `scheduler: scheduler` | per-subscription | Audit with timer duration, same latest/idle policy. |
| `timing/control=selector/mode=debounce` | Transformation + Dynamic Expansion | T* → T* | `duration: durationSelector` | — | per-subscription | Replace duration on each source next; emit on current duration next; source complete flushes pending; duration complete alone does not release. |
| `timing/control=time/mode=debounce` | Transformation | T* → T* | `duration: duration` | `scheduler: scheduler` | per-subscription | Schedule quiet period, replace pending work; flush pending on complete. |
| `timing/control=selector/mode=throttle` | Transformation + Dynamic Expansion | T* → T* | `duration: durationSelector` | `config: throttleConfig` | per-subscription | Duration admission exhaust; leading/trailing default true/false; trailing next may start new duration; completion waits only as required. |
| `timing/control=time/mode=throttle` | Transformation | T* → T* | `duration: duration` | `scheduler: scheduler`, `config: throttleConfig` | per-subscription | Scheduled duration, same leading/trailing and admission rules. |
| `timing/control=signal/mode=sample` | Transformation + Combination | T* → T* | `notifier: signal` | — | per-subscription | Source connects first, stores latest; sampling next releases once and clears; notifier complete ignored; source complete does not flush. |
| `timing/control=time/mode=sample` | Transformation | T* → T* | `period: duration` | `scheduler: scheduler` | per-subscription | Periodic sampling clock; latest unsampled value only. |
| `timing/control=selector/mode=delay` | Transformation + Dynamic Expansion + Flattening | T* → T* | `duration: durationSelector` | `subscriptionDelay: signal` | per-subscription | Optional subscription delay, then per-value concurrent duration; duration next releases its payload; duration complete alone drops it. |
| `timing/control=time/mode=delay` | Transformation + Dynamic Expansion + Flattening | T* → T* | `due: due` | `scheduler: scheduler` | per-subscription | Use scheduled duration per value; source error is not delayed by delay itself. |
| `reconnect/control=budget/trigger=error` | Feedback + Transformation | T* → T* | — | `count: count`, `delay: retryDelay`, `resetOnSuccess: flag` | per-subscription | Count retries, default Infinity; optional delay per failure, reset on success. Delay notifier completing without next completes result. |
| `reconnect/control=notifier/trigger=error` | Feedback + Transformation + Dynamic Expansion | T* → T* | `notifier: notifierFactory` | — | per-subscription | Feed terminal event into a shared notifier-factory stream; on eligible notifier next reconnect; notifier terminals and active attempt govern result. |
| `reconnect/control=budget/trigger=complete` | Feedback + Transformation | T* → T* | — | `count: count`, `delay: repeatDelay` | per-subscription | Count total executions, default Infinity; nonpositive count is empty; optional delay between completions. |
| `reconnect/control=notifier/trigger=complete` | Feedback + Transformation + Dynamic Expansion | T* → T* | `notifier: notifierFactory` | — | per-subscription | Feed terminal event into a shared notifier-factory stream; on eligible notifier next reconnect; notifier terminals and active attempt govern result. |
| `recovery/action=replace/trigger=error` | Transformation + Dynamic Expansion + Flattening | T* → (T\|R)* | `selector: recoverSelector` | — | per-subscription | Selector receives error and caught source; rethrow or replace; preserve teardown ordering for synchronous errors. |
| `recovery/action=advance/trigger=terminal` | Combination | T* × … × U* → R* | `inputs: inputs` | — | per-subscription | Advance through fixed inputs on error or complete, suppress source errors, complete when inputs exhausted. |
| `deadline/deadline=first/fallback=optional` | Transformation + Dynamic Expansion + Flattening | T* → (T\|R)* | `first: due` | `with: timeoutSelector`, `scheduler: scheduler`, `meta: timeoutMeta` | per-subscription | At least one deadline; first may be Date; each re-arms after value; expiry closes source, selects fallback or errors; source error is not timeout. |
| `deadline/deadline=first/fallback=required` | Transformation + Dynamic Expansion + Flattening | T* → (T\|R)* | `first: due`, `with: input` | `scheduler: scheduler` | per-subscription | Legacy timeoutWith requires replacement input; Date corresponds to first deadline and numeric due to each. |
| `deadline/deadline=each/fallback=optional` | Transformation + Dynamic Expansion + Flattening | T* → (T\|R)* | `each: duration` | `with: timeoutSelector`, `scheduler: scheduler`, `meta: timeoutMeta` | per-subscription | At least one deadline; first may be Date; each re-arms after value; expiry closes source, selects fallback or errors; source error is not timeout. |
| `deadline/deadline=each/fallback=required` | Transformation + Dynamic Expansion + Flattening | T* → (T\|R)* | `each: duration`, `with: input` | `scheduler: scheduler` | per-subscription | Legacy timeoutWith requires replacement input; Date corresponds to first deadline and numeric due to each. |
| `deadline/deadline=both/fallback=optional` | Transformation + Dynamic Expansion + Flattening | T* → (T\|R)* | `first: due`, `each: duration` | `with: timeoutSelector`, `scheduler: scheduler`, `meta: timeoutMeta` | per-subscription | At least one deadline; first may be Date; each re-arms after value; expiry closes source, selects fallback or errors; source error is not timeout. |
| `distribution/connector=custom/mode=manual` | Distribution | T* → Connectable<T> | `connector: connector` | — | shared-connector | Return manual connectable. |
| `distribution/connector=subject/mode=manual` | Distribution | T* → Connectable<T> | — | — | shared-connector | Subject connector. |
| `distribution/connector=current/mode=manual` | Distribution | T* → Connectable<T> | `initial: constant` | — | shared-connector | BehaviorSubject initial/current; terminal late subscription differs from replay. |
| `distribution/connector=last/mode=manual` | Distribution | T* → Connectable<T> | — | — | shared-connector | AsyncSubject retains final value until completion. |
| `distribution/connector=replay/mode=manual` | Distribution | T* → Connectable<T> | — | `bufferSize: count`, `windowTime: duration`, `clock: clock` | shared-connector | ReplaySubject history. |
| `distribution/connector=factory/mode=scoped` | Distribution + Transformation | T* → R* | `selector: shareSelector` | `connector: connectorFactory` | selector-scope | Connect selector result before upstream, under selector scope. |
| `distribution/connector=existing/mode=refCount` | Distribution | Connectable<T> → T* | — | — | shared-connector | Requires connectable source, connect first consumer and disconnect last; guard stale connection identities. |
| `distribution/connector=factory/mode=automatic` | Distribution | T* → T* (shared execution) | — | `connector: connectorFactory`, `resetOnError: resetRule`, `resetOnComplete: resetRule`, `resetOnRefCountZero: resetRule` | shared-connector | Defaults Subject connector and true resets; reset notifier and reason govern disconnect. |
| `distribution/connector=replay/mode=automatic` | Distribution | T* → T* (shared execution) | — | `bufferSize: count`, `windowTime: duration`, `clock: clock`, `refCount: flag` | shared-connector | Normalized positional/config shape; config overload requires refCount explicitly, default positional false. Reset on error true, on complete false, on zero follows refCount. |
| `distribution/connector=custom/mode=legacyScoped` | Distribution | T* → R* | `connector: connector`, `selector: shareSelector` | — | selector-scope | Legacy selector overload; connect selector result before upstream; connector lifetime differs by adapter. |
| `distribution/connector=subject/mode=legacyScoped` | Distribution | T* → R* | `selector: shareSelector` | — | selector-scope | Legacy selector overload; connect selector result before upstream; connector lifetime differs by adapter. |
| `distribution/connector=replay/mode=legacyScoped` | Distribution | T* → R* | `selector: shareSelector` | `bufferSize: count`, `windowTime: duration`, `clock: clock` | selector-scope | Legacy selector overload; connect selector result before upstream; connector lifetime differs by adapter. |
| `routing/mode=complement` | Distribution + Transformation | T* → T* × T* | `predicate: predicate` | `thisArg: constant` | per-branch-subscription | Return two filtered Observable descriptions; no automatic multicast. |
| `observe/event=selected` | Transformation | T* → T* | — | `hooks: hooks` | per-subscription | No hooks is identity; tap callbacks run before forwarding; unsubscribe hook only early teardown; finalize all reasons. |
| `observe/event=finalize` | Transformation | T* → T* | `effect: effect` | — | per-subscription | Teardown callback on complete/error/unsubscribe; no value projection. |
| `protocol/direction=encode` | Transformation | T* → Notification<T>* | — | — | per-subscription | Encode next/error/complete, terminal value followed by complete. |
| `protocol/direction=decode` | Transformation | Notification<T>* → T* | — | — | per-subscription | Decode actual protocol, terminal signal closes destination; non-notification source is outside typed signature. |
| `schedule/target=connection` | Transformation | T* → T* | `scheduler: scheduler` | `delay: duration` | per-subscription | Schedule upstream connection; cancellation before due prevents subscription. |
| `schedule/target=notification` | Transformation | T* → T* | `scheduler: scheduler` | `delay: duration` | per-subscription | Schedule downstream next/error/complete; does not change upstream producer scheduler. |
| `clock/measurement=absolute` | Transformation | T* → Timestamp<T>* | — | `clock: clock` | per-subscription | Read clock at each next and attach timestamp. |
| `clock/measurement=elapsed` | Transformation | T* → TimeInterval<T>* | — | `scheduler: clock` | per-subscription | Read at connection and each next; emit elapsed difference with value. |
| `production/mode=values` | Production | ∅ → T* | `values: values` | — | source-connection | Produce specified values. |
| `production/mode=sequence` | Production | ∅ → T* | `sequence: sequence` | `scheduler: scheduler` | source-connection | Adapt/generate a sequence. |
| `production/mode=adapt` | Production | ∅ → T* | `input: input` | `scheduler: scheduler` | source-connection | Adapt ObservableInput; scheduled form also needs scheduler. |
| `production/mode=event` | Production | ∅ → T* | `event: eventSource` | — | source-connection | Attach external listeners per subscription; remove on teardown. |
| `production/mode=timer` | Production | ∅ → T* | `due: due` | `period: duration`, `scheduler: scheduler` | source-connection | Scheduled production; interval is periodic timer specialization. |
| `production/mode=factory` | Production | ∅ → T* | `factory: factory` | — | source-connection | Invoke factory on subscription. |
| `production/mode=conditional` | Production | ∅ → T* | `condition: sourceCondition`, `whenTrue: input`, `whenFalse: input` | — | source-connection | Choose source per subscription. |
| `production/mode=resource` | Production | ∅ → T* | `resource: resourceSpec` | — | source-connection | Own resource and source lifetime. |
| `production/mode=callback` | Production | ∅ → T* | `callback: callbackSpec` | `scheduler: scheduler` | source-connection | Adapt callback registration/invocation contract. |
| `production/mode=empty` | Production | ∅ → T* | — | — | source-connection | Complete without values. |
| `production/mode=never` | Production | ∅ → T* | — | — | source-connection | Remain silent until unsubscription. |
| `production/mode=error` | Production | ∅ → T* | `error: eventError` | — | source-connection | Emit terminal error. |
| `consumption/mode=subscribe` | Consumption | T* → ∅ | `consumer: consumer` | — | consumer | Deliver protocol to observer; return Subscription handle. |
| `consumption/mode=forEach` | Consumption | T* → ∅ | `consumer: consumer` | — | consumer | Invoke handler for next; Promise<void> resolves on completion. |
| `consumption/mode=firstValue` | Consumption | T* → ∅ | — | `options: promiseOptions` | consumer | Resolve first value then close; default or EmptyError on empty. |
| `consumption/mode=lastValue` | Consumption | T* → ∅ | — | `options: promiseOptions` | consumer | Retain last until complete; default or EmptyError on empty. |

## 4. Key grammar examples

### Flattening: admission and input shape

| Input form | Merge | Switch | Concat | Exhaust |
| --- | --- | --- | --- | --- |
| Inner descriptions | mergeAll | switchAll | concatAll | exhaustAll |
| Fused projection | mergeMap | switchMap | concatMap | exhaustMap |
| Constant inner | mergeMapTo | switchMapTo | concatMapTo | not specified |
| Stateful projection | mergeScan | switchScan | not specified | not specified |

The absence of a case means the initial grammar does not define it, not that such a custom composition cannot exist. Fused projection is invoked at admission; it is not equivalent to eager map followed by flattening for arbitrary callbacks.

```text
when outer.next(value):
  switch: disconnect(previousInner), project(value), connect(newInner)
  concat: queue(value); when idle, project(head), connect(newInner)
  exhaust: if idle project(value), connect(newInner); else ignore work
  merge: if capacity available project(value), connect(newInner); else queue(value)
when inner.next(result): emit(result)
when successful inner finalization: free capacity; admit queued work
when outer.complete: complete only after active and admitted pending work drains
when error/unsubscribe: terminate or close owned connections, discard queue
```

The detailed synchronous/reentrant ordering of merge/concat/switch/exhaust differs. This is an ordered contract sketch, not a complete Mealy transition system.

### Grouping: same control, different output

| Boundary | Buffer | Window |
| --- | --- | --- |
| count | array on close | live inner description on open |
| time | array on close | live inner description on open |
| signal | array on close | live inner description on open |
| toggle | array per opening/closing pair | live inner per pair |
| when | selector next closes | selector next or complete closes |
| completion | toArray | not specified |
| key | not specified | groupBy |

bufferWhen and windowWhen are not exact dual implementations: windowWhen also reacts to closing-notifier completion. GroupBy has special group-dependent source ownership. A count, duration or signal does not independently determine output type.

### Recovery: a trigger is not an action

retry/repeat choose a terminal trigger, reconnect action, count or notifier and attempt ownership. catchError chooses a replacement from an error and caught source. timeout needs at least first or each deadline and has an optional fallback; timeoutWith requires replacement. A recovered source is not necessarily the original source.

### Observation, representation and scheduling

tap hooks select observation events without changing intended value type; finalize selects teardown. materialize changes protocol signals to values; dematerialize requires notification values. subscribeOn targets opening the upstream connection; observeOn targets downstream notification delivery. Neither is a general change to source production time.

## 5. Connection ownership and ordered contracts

Each case references one of the following reusable execution contracts and adds its branch detail. Ownership is mandatory. Control-stream subscriptions, scheduled actions, pending buffers and inner connections cannot outlive their owner unless explicitly scoped/shared.

### value

**Owner:** per-subscription · **Roles:** source, destination, local-state

1. subscribe: initialize local state before connecting upstream.
2. source.next: evaluate configured user function/guard, update state if applicable, emit only the specified result.

**Terminal:** Successful completion emits final result only when case requires it. Source error or thrown user function terminates; no fabricated completion.

**Teardown:** Close owned source, discard retained state. No implicit sharing.

### fixed

**Owner:** per-subscription · **Roles:** primary, auxiliary-inputs, destination, per-input-state

1. subscribe: connect fixed inputs in the operator-defined order.
2. input.next: update relevant input memory; apply chosen coordination rule; emit only when readiness/trigger condition holds.

**Terminal:** Apply the selected completion rule; error propagates except explicit resume recipe.

**Teardown:** Close all owned input connections and release queues/history.

### collected

**Owner:** per-subscription · **Roles:** outer, collected-descriptions, inner, destination

1. outer.next: retain description, do not connect it.
2. outer.complete: connect collected inputs using selected latest or zip coordination.
3. inner.next: coordinate according to selected policy.

**Terminal:** Outer error prevents joining; inner error terminates; empty/early completion follows selected static combinator.

**Teardown:** Close outer and any opened inners; release collection.

### flatten

**Owner:** per-subscription · **Roles:** outer, pending-work, inner, destination

1. outer.next: evaluate admission on the work target before projection if fused.
2. admitted work: reserve slot/replace previous connection as required, project if applicable, connect inner.
3. inner.next: update optional state before forwarding.
4. inner.complete/finalize: free successful slot and drain eligible queued work.

**Terminal:** Outer completion waits for active/queued admitted work; error terminates immediately; cancellation is not successful completion.

**Teardown:** Close outer/inners, pending actions; discard queue/state.

### grouping

**Owner:** per-subscription · **Roles:** source, boundary-control, active-groups, destination

1. subscribe: open initial group where specified; connect source/control in branch-specific order.
2. source.next: append to active buffers or route into open windows.
3. boundary event: close selected group and optionally open replacement; buffer emits array on close; window emits live description on open.

**Terminal:** On successful source completion flush buffers or close windows, with operator-specific empty-group rules; source/control error propagates according to recipe.

**Teardown:** Cancel controls and scheduled work; release buffers; close/unsubscribe owned windows according to contract. Keyed group ownership is a separate case.

### keyed

**Owner:** group-and-outer · **Roles:** source, outer-destination, key-registry, group-consumers, group-duration

1. source.next: project key, lookup or create subject and emit group descriptor before routing the value.
2. group duration next/complete: close group and remove key; duration error reaches that group.
3. outer unsubscribe: defer upstream teardown if subscribed groups remain.

**Terminal:** Source failure/completion notifies groups and outer; group-specific duration termination does not necessarily terminate outer.

**Teardown:** Retain upstream only while required by outer/active group consumers; release registry on final teardown.

### duration

**Owner:** per-subscription · **Roles:** source, duration-control, pending-payload, destination

1. source.next: update pending payload/state as specified, apply duration-admission rule, create/control duration only when required.
2. duration.next: release selected pending payload, clear/reset or rearm according to branch.

**Terminal:** Duration completion without next, source completion, and error are distinct; consult branch rules.

**Teardown:** Close owned source/control connections or timers; discard pending payload.

### reconnect

**Owner:** per-subscription · **Roles:** source-attempt, terminal-event, notifier-or-timer, destination

1. source.next: forward; optionally reset retry counter.
2. selected terminal: test budget and policy; close old attempt; optionally await eligible notifier next; open a new attempt.
3. nonselected terminal: forward.

**Terminal:** Exhausted retry propagates error; exhausted repeat completes; notifier terminals and synchronous resubscription have distinct contracts.

**Teardown:** Close active attempt and any waiting control; do not reconnect after downstream closure.

### replace

**Owner:** per-subscription · **Roles:** source, failure-or-deadline, fallback, destination

1. source.next: forward and maintain deadline when configured.
2. eligible error/deadline: close source as required, select replacement, connect fallback or emit error.

**Terminal:** Replacement follows its own protocol; ordinary upstream error is not automatically a timeout; successful completion ends execution.

**Teardown:** Cancel owned upstream, fallback and pending deadline; release metadata.

### distribute

**Owner:** shared-connector · **Roles:** upstream, connector, consumer-connections, reset-control

1. consumer.subscribe: attach consumer to connector; establish upstream when configured.
2. upstream.next: route through connector memory/delivery policy.
3. consumer.finalize/terminal: apply connector-specific disconnect/reset rule.

**Terminal:** Subject, BehaviorSubject, ReplaySubject and AsyncSubject differ in late-subscriber behavior; reset is not synonymous with disconnect.

**Teardown:** Ownership is shared, not individual; last-consumer teardown disconnects only when policy requires. Manual connection uses explicit handle.

### scoped

**Owner:** selector-scope · **Roles:** source, connector, selector-result, destination

1. subscribe: establish connector, evaluate selector, connect selector result before upstream.
2. upstream signals: distribute through scope connector.

**Terminal:** Result and upstream terminal behavior follows selector/connector contract.

**Teardown:** Close result and scoped upstream under same owner.

### route

**Owner:** per-branch-subscription · **Roles:** source-description, true-branch, false-branch

1. construct: return complementary filtered descriptions, not one automatic shared connection.
2. branch.subscribe: independently connect source; evaluate its predicate and forward matching branch.

**Terminal:** Each branch follows its own connection protocol.

**Teardown:** Close only the subscribed branch's owned source.

### inspect

**Owner:** per-subscription · **Roles:** source, observer-hook, destination

1. subscribe: observe selected opening phase.
2. source notification: run configured hook in specified order then forward if hook succeeds.
3. teardown: invoke applicable unsubscribe/finalize hooks.

**Terminal:** Hook may throw or mutate; finalize is distinct from complete/error.

**Teardown:** Invoke finalization once for the applicable execution; no asynchronous work ownership implied by tap.

### protocol

**Owner:** per-subscription · **Roles:** source, notification-representation, destination

1. source.next or terminal: encode/decode as selected; maintain ordered terminal delivery.

**Terminal:** Encoded terminal becomes next followed by complete; decoded terminal closes destination. Subscription/unsubscription are not materialized.

**Teardown:** Close source on terminal or downstream closure.

### schedule

**Owner:** per-subscription · **Roles:** source, scheduler, scheduled-action, destination

1. subscribe: schedule connection or connect immediately and schedule notification delivery.
2. due action: execute only while owned and not closed.

**Terminal:** Schedule or forward terminal according to target; no new emissions after downstream termination.

**Teardown:** Cancel scheduled actions owned by connection.

### recursive

**Owner:** per-subscription · **Roles:** source, recursive-work, inner, pending-queue, destination

1. admitted work: emit value, project recursively and connect inner.
2. inner.next: feed value back into admission; optional concurrency controls active work.
3. successful inner finalization: release slot and admit queued work.

**Terminal:** Wait for outer completion, active work and pending queue to drain; error terminates.

**Teardown:** Cancel recursive connections and pending actions, discard queue.

### source

**Owner:** source-connection · **Roles:** external-producer, destination, resource

1. subscribe: acquire/adapt source according to configured production mechanism.
2. external/value/time event: emit only according to source contract.

**Terminal:** Source may complete, error or remain live indefinitely.

**Teardown:** Release resources/listeners/scheduled work if producer supports teardown.

### consume

**Owner:** consumer · **Roles:** source, consumer, subscription

1. connect: open source subscription.
2. source.next: deliver to sink or retain chosen result.
3. source terminal: deliver terminal/result according to consumer contract.

**Terminal:** Early selection can close upstream; Promise conversion is an external sink, not Observable-to-Observable transformation.

**Teardown:** Unsubscribe owned connection where handle exists; Promise conversion does not provide ordinary subscription cancellation.

## 6. Operand dictionary

| Kind | Meaning |
| --- | --- |
| `projection` | (value:T,index:number) => R |
| `constant` | A value of a declared type; undefined can be a deliberate value |
| `path` | A sequence of property keys |
| `predicate` | (value:T,index:number) => boolean; additional source/this argument per adapter |
| `reducer` | (state:S,value:T,index:number) => S |
| `seed` | Initial accumulator value of type S |
| `comparator` | A declared equality or ordering function; semantics are case-specific |
| `keySelector` | (value:T) => K |
| `propertyKey` | A property key of T |
| `count` | A numeric count, index, capacity or limit with scope specified by case |
| `duration` | Numeric duration; numeric edge cases retain upstream meaning |
| `due` | Numeric time or Date |
| `scheduler` | SchedulerLike |
| `clock` | TimestampProvider / scheduler clock |
| `signal` | ObservableInput<unknown> |
| `inputs` | Ordered list of ObservableInput values (possibly empty) |
| `input` | ObservableInput<R> |
| `innerProject` | (value:T,index:number) => ObservableInput<R> |
| `stateProject` | (state:S,value:T,index:number) => ObservableInput<S> |
| `durationSelector` | (value:T,index?:number) => ObservableInput<unknown> |
| `closingSelector` | () => ObservableInput<unknown> |
| `toggleSelector` | (opening:O) => ObservableInput<unknown> |
| `groupDuration` | (group:GroupedObservable<K,V>) => ObservableInput<unknown> |
| `groupConnector` | () => SubjectLike<V> |
| `connector` | SubjectLike<T> or factory, according to form |
| `connectorFactory` | () => SubjectLike<T> |
| `shareSelector` | (shared:Observable<T>) => ObservableInput<R> |
| `resetRule` | boolean or notifier factory, with event-specific arguments |
| `retryDelay` | number or (error:unknown,retryCount:number) => ObservableInput<unknown> |
| `repeatDelay` | number or (repeatCount:number) => ObservableInput<unknown> |
| `notifierFactory` | (terminalEvents:Observable<unknown>) => ObservableInput<unknown> |
| `recoverSelector` | (error:unknown,caught:Observable<T>) => ObservableInput<R> |
| `timeoutSelector` | (info:TimeoutInfo) => ObservableInput<R> |
| `errorFactory` | () => unknown |
| `values` | Ordered finite list of values |
| `resultSelector` | Legacy result projection; argument roles vary by operator |
| `combineProject` | (...values:V) => R |
| `hooks` | Partial observer plus optional subscribe/unsubscribe/finalize hooks |
| `effect` | () => void |
| `flag` | boolean |
| `eventSource` | External event target and event registration configuration |
| `factory` | () => ObservableInput<T> |
| `sequence` | Iterable/array-like or sequence generation specification |
| `callbackSpec` | Callback adaptation specification |
| `resourceSpec` | Resource factory and source factory |
| `consumer` | Observer or consumption function |
| `promiseOptions` | Default and other Promise-conversion configuration |
| `throttleConfig` | leading/trailing flags |
| `keyedOptions` | Element projection, per-group duration and connector options |
| `timeoutMeta` | User metadata for timeout information |
| `sourceCondition` | Source-selection condition |
| `eventError` | Error value or factory, depending on adapter |

## 7. Validation fixtures

| Fixture | Expected | Reason |
| --- | --- | --- |
| latest-inner-projection | Accept | Dynamic Expansion + Flattening; projected work uses switch admission. |
| count-buffer | Accept | Count boundary has size operand. |
| count-window | Accept | Same boundary vocabulary with window output. |
| notifier-stop | Accept | Signal operand and source lifetime control. |
| deadline-fallback | Accept | Deadline with a typed fallback selector. |
| group-duration | Accept | Per-group control under group-and-outer ownership. |
| share-reset-signal | Accept | Connector reset is shared, not per observer. |
| missing-count | Reject | Count boundary requires a size. |
| time-is-not-count | Reject | Wrong operand role despite both often being numbers. |
| invalid-state-admission | Reject | No state/exhaust recipe specified by this closed grammar. |
| missing-inner-project | Reject | Fused expansion needs a projection. |
| wrong-flat-input | Reject | Flattening descriptions require higher-order input. |
| wrong-control | Reject | Notifier is a stream, not a predicate. |
| keyed-buffer-not-specified | Reject | Keyed buffer not in this grammar; custom workflow may be possible. |
| window-not-array | Reject | Window emits live inner descriptions, not arrays. |
| missing-deadline | Reject | First-deadline variant needs first. |
| wrong-sharing-owner | Reject | Shared connector owns upstream. |
| refcount-ordinary-input | Reject | refCount requires connectable source. |
| decode-ordinary-values | Reject | Protocol decode requires notification values. |
| illegal-scheduler-option | Reject | Schedule separately; not an operand of projection. |
| partition-is-not-shared | Reject | Two descriptions do not imply one shared execution. |
| incorrect-boundary-owner | Reject | Group subscribers can outlive the outer subscription. |
| unknown-policy-axis | Reject | Unknown choice is rejected rather than silently ignored. |

Run `node verify.mjs && node verify-normalization.mjs && node verify-grammar.mjs`. Coverage checks require every original operator, every M01 policy and M02 term reference, valid recipe shape and every defined pipeable case accounted for. The positive and negative fixtures test the same validator used for profiles. This is structural verification, not stream execution.

## 8. Boundaries and next milestone

The production and consumption cases establish the grammar shape for the remaining TDT roles, outside the 114-name count. They are illustrative source/sink classes, not an exhaustive audit of root/static/auxiliary API overloads. M03 retains original M01 classifications even where their topology is a pedagogical abstraction. For accurate concrete adapters consult the tagged sources.

M04 defines composition, derivation, equivalence and compatibility rules. M05 builds executable interpretation/adapters; M06 tests actual execution, cancellation, subscription order, scheduling, errors, reentrancy and lifecycle against RxJS 7.8.2. No claim of minimality, complete Mealy semantics or behavioral parity is made here.

### Selected tagged source checks

- [buffer.ts](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/buffer.ts)
- [window.ts](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/window.ts)
- [bufferWhen.ts](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/bufferWhen.ts)
- [windowWhen.ts](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/windowWhen.ts)
- [timeout.ts](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/timeout.ts)
- [combineLatestAll.ts](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/combineLatestAll.ts)
- [partition.ts](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/partition.ts)
- [switchMap.ts](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/switchMap.ts)
- [mergeInternals.ts](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/mergeInternals.ts)
- [takeUntil.ts](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/takeUntil.ts)
