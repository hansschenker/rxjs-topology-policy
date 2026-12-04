# M02 — Policy Normalization and Reduction

Created by Hans Schenker with the help of OpenAI ChatGPT (GPT-6.2).

**Normalized Policy Vocabulary (NPV) · RxJS 7.8.2 · 4 December 2026**

> Learn the topologies. Understand the reusable policies. Derive the operators.

## 1. Objective

M01 classified 114 public pipeable names using 10 TDT patterns and 72 qualified policy choices in 11 families. M02 factors the policy choices into a smaller reusable vocabulary without changing the original atlas. The original family names and familiar operator names remain useful as derived recipes.

```mermaid
flowchart TD
 T["Typed topology — structure"] --> N["Normalized policy building blocks"]
 N --> P["Configured policy recipe — role, guard, state, action"]
 P --> O["Operator specialization"]
```

**Normalization is not synonym replacement.** The same control condition can drive different actions, and the same action can be triggered by different events. For example, count can close a buffer or terminate a take; completion can emit a final aggregate or open another connection. Conversely, two similarly named original policies can have different roles and lifecycle semantics.

## 2. Results and counting convention

| Metric | M01 | M02 |
| --- | ---: | ---: |
| Structural patterns | 10 | 10 |
| Named qualified policy choices / reusable building blocks | 72 | 29 |
| Vocabulary categories (not added to totals) | 11 | 6 |
| Topologies + named policy vocabulary | 82 | 39 |
| Pipeable names accounted for | 114 | 114 |

The reusable policy label count falls by 43 (59.7%); the combined named vocabulary count falls by 43 (52.4%). These are counts under the stated teaching convention, not equivalent measures of semantic complexity or a proof of 29 independent primitives. Event names, admission policies and actions are all included in the new count; the categories have unequal abstraction levels. The earlier 72 descriptive choices are retained as recipes. Configuration includes role/owner, selectors, indexes, counts, durations, buffer shapes, comparators, seeds, leading/trailing modes, connection/reset options and scheduling choices. Generic rule syntax and the recipe-specific decisions are not counted. They still have to be understood to implement exact behavior. The separate static/API-boundary inventory remains outside the 29 count.

## 3. Vocabulary

| Group | Names | Count |
| --- | --- | ---: |
| event | `next`, `error`, `complete`, `subscribe`, `unsubscribe`, `finalize` | 6 |
| control | `count`, `predicate`, `signal`, `time` | 4 |
| memory | `all`, `latest`, `fifo`, `fold` | 4 |
| admission | `merge`, `switch`, `concat`, `exhaust` | 4 |
| action | `project`, `emit`, `connect`, `disconnect`, `reset`, `observe`, `route`, `schedule` | 8 |
| representation | `encode`, `decode`, `clock` | 3 |
| **Total** | | **29** |

### event

| Building block | Meaning |
| --- | --- |
| `event.next` | A value notification, with an explicit source or control origin. |
| `event.error` | A terminal failure notification, with its error payload. |
| `event.complete` | A successful terminal notification. |
| `event.subscribe` | Opening a connection; distinguish upstream, inner and consumer connections. |
| `event.unsubscribe` | Early closure/cancellation of a connection; distinct from complete/error. |
| `event.finalize` | Teardown of a connection for any termination reason; may follow early unsubscribe or a terminal notification. |

### control

| Building block | Meaning |
| --- | --- |
| `control.count` | Test a cardinality or index in a named scope (values, matches, connections, attempts, pending items). |
| `control.predicate` | Test a condition on values or state; evaluation point, index, inclusive rule and comparison are explicit. |
| `control.signal` | Use notifications from a named control Observable; identify which notification, its lifetime and subscription order. |
| `control.time` | Use a clock or timer source to define a duration, deadline, period or age bound. Time does not originate in the rule itself. |

### memory

| Building block | Meaning |
| --- | --- |
| `memory.all` | Retain a collection, set, or keyed registry; shape, ordering, bounds and ownership are explicit. |
| `memory.latest` | Retain a current or previous item, possibly per input/key; distinguish absent from undefined and clear on consumption when needed. |
| `memory.fifo` | Retain pending items in arrival order; enqueue/dequeue, capacity, matching and release rules are explicit. |
| `memory.fold` | Maintain state by applying a reducer; seed, initialization, update and emission timing are explicit. |

### admission

| Building block | Meaning |
| --- | --- |
| `admission.merge` | Admit overlapping work; optionally bound active connections and queue at capacity. |
| `admission.switch` | Close previous admitted connection before admitting latest work. |
| `admission.concat` | Queue until capacity is available; admit one at a time. |
| `admission.exhaust` | Ignore incoming work while busy; distinguish rejection of work from loss of its payload. |

### action

| Building block | Meaning |
| --- | --- |
| `action.project` | Evaluate a specified function or constant to construct a value, key, source description or metadata. |
| `action.emit` | Deliver a next/error/complete notification to a named destination; empty output is absence of emit, not an emitted undefined. |
| `action.connect` | Open a named source/inner/control/consumer connection under a declared owner. |
| `action.disconnect` | Close a named connection and request teardown; underlying external work stops only if cancellable. |
| `action.reset` | Clear or reinitialize named state, counters, or connector; distinguish resetting from disconnecting. |
| `action.observe` | Perform a designated inspection/cleanup effect at a named event and phase. |
| `action.route` | Choose destination(s) or send to all attached destinations; may establish a keyed group. |
| `action.schedule` | Delegate execution of an identified action to a scheduler; specify clock, due time, ordering and teardown ownership. |

### representation

| Building block | Meaning |
| --- | --- |
| `representation.encode` | Reify a protocol notification as an ordinary value. |
| `representation.decode` | Interpret a notification-shaped value as a protocol notification. |
| `representation.clock` | Read time from a declared clock/time provider; distinguish absolute readings from elapsed differences. |

## 4. Reading a normalized recipe

A rule identifies the origin of an event, guards, retained state, admitted work, ordered actions and destination. Write a rule as **on event / when condition / remember or act**. The table below is a vocabulary-level decomposition: term lists identify relevant building blocks, not an ordered instruction sequence or a sufficient behavioral specification. The recipe text and the original operator's contract retain the distinctions. A policy may not need every listed building block in every configuration.

### Normalization example: count, time and signal

| Condition | Buffering | Windowing | Lifetime |
| --- | --- | --- | --- |
| count | bufferCount | windowCount | take / skip |
| time | bufferTime | windowTime | deadline via timeout |
| signal | buffer | window | takeUntil / skipUntil |

The control condition is reusable, but topology and action determine meaning. A window opens a live substream, whereas a buffer retains an array. A time source or scheduler must supply time. A count guard identifies the counted entity and whether the threshold is inclusive. A control signal identifies the notifier event, not just a Boolean.

### Normalization example: reconnection

| Trigger | Action | Configuration | Operator |
| --- | --- | --- | --- |
| error | disconnect/connect | retry count, delay, resetOnSuccess | retry |
| complete | disconnect/connect | total execution count, delay | repeat |
| error + notifier next | disconnect/connect | notifier factory | retryWhen |
| complete + notifier next | disconnect/connect | notifier factory | repeatWhen |

Source next values still propagate. Reconnection opens a new subscription; it does not resurrect a terminated Subject. Retry counts retries, repeat counts total executions. Notifier completion/error and cancellation have their own rules.

### Normalization example: memory plus timing and admission

| Operator | Memory | Duration admission | Release |
| --- | --- | --- | --- |
| debounce | latest pending | switch duration per source next | current duration next; flush on source completion |
| audit | latest pending | exhaust duration start while active | duration next; source completion may wait |
| throttle | latest pending (trailing optional) | exhaust duration start | leading and/or trailing; trailing can start new duration |
| sample | latest pending | independent control | notifier next; clear pending |
| delayWhen | per-value retained payload | merge durations | each duration next |

Admission acts on duration connections, not necessarily on business values. In audit, all source values update the retained latest even while duration-start admission is exhausted. Audit duration completion without next does not release; debounce duration completion without next does not release immediately; source completion flushes debounce. sample does not flush on source completion and does not emit the same pending value on every tick. delayWhen duration completion without next drops the delayed value in v7. Throttle completion and trailing cases are distinct. See tagged sources linked below.

### Normalization example: observation versus representation

tap: observe selected next/error/complete/subscribe/unsubscribe/finalize events and forward unchanged signals if hooks succeed. finalize: observe teardown, not just complete. materialize: encode notifications and emit as data, including a terminal notification followed by complete. dematerialize: decode and deliver actual notifications. Neither materialize nor dematerialize makes subscription/unsubscription into ordinary notifications. User observation callbacks can throw or mutate; pass-through is the intended behavior, not unconditional observational equivalence.

## 5. Complete 72-to-29 mapping

Each M01 key appears exactly once. The recipe column preserves role/trigger/action distinctions. Qualified terms are used to prevent accidental collisions. Admission names can describe related static/dynamic decisions without asserting operator equivalence.

| M01 policy | Normalized building blocks | Recipe sketch |
| --- | --- | --- |
| `boundary.completion` | `event.complete`, `action.emit` | On source complete, release the configured accumulated/group result, then terminate as prescribed. |
| `boundary.count` | `event.next`, `control.count`, `action.reset` | Update the count in the relevant group; open/close/reset at configured count positions. Buffer/window delivery follows topology. |
| `boundary.key` | `event.next`, `action.project`, `memory.all`, `action.route` | Project a key, look up/create its group in a keyed registry, then route the value; group lifetime remains explicit. |
| `boundary.signal` | `control.signal`, `event.next`, `action.reset` | On closing-control next, end the active group and establish the next one; buffer/window topology determines delivery. |
| `boundary.time` | `control.time`, `action.schedule`, `action.reset` | Use scheduled time boundaries for opening/closing/reset; source completion and optional size limit remain separate. |
| `boundary.toggle` | `control.signal`, `event.next`, `action.connect`, `action.project`, `memory.all`, `action.disconnect` | Opening next creates group and its closing connection; track active groups, close only the selected group on its prescribed event. |
| `boundary.when` | `action.project`, `action.connect`, `control.signal`, `event.next`, `action.disconnect`, `action.reset` | Create a fresh control description at the required point, connect, react to its next, close/reset or replace; completion/error handling depends on recipe. |
| `concurrency.concat` | `admission.concat`, `memory.fifo`, `action.connect`, `event.complete` | Queue incoming work and connect serially after the active work completes; keep projection admission timing explicit. |
| `concurrency.exhaust` | `admission.exhaust`, `action.connect`, `event.complete` | Connect only if idle; ignore new work while busy; free admission on completion; errors terminate as specified. |
| `concurrency.merge` | `admission.merge`, `memory.fifo`, `control.count`, `action.connect`, `event.complete` | Admit overlap, queue when at capacity; connect queued work as slots free; drain before outer completion. |
| `concurrency.switch` | `admission.switch`, `action.disconnect`, `action.connect` | On new work, close previous inner before opening latest; terminal rules depend on outer/inner roles. |
| `coordination.collectInputs` | `memory.all`, `event.next`, `event.complete`, `action.connect` | Collect inner descriptions until outer completes, then connect them using the chosen coordination policy. |
| `coordination.concat` | `admission.concat`, `memory.fifo`, `action.connect`, `event.complete` | Connect to known inputs serially; the fixed input list exists before execution, unlike higher-order arrivals. |
| `coordination.latest` | `memory.latest`, `event.next`, `control.predicate`, `action.emit` | Remember latest per input; once all initialized, any input next emits the selected tuple/result. |
| `coordination.merge` | `admission.merge`, `action.connect`, `action.emit` | Connect fixed inputs according to concurrency and forward their values; no outer stream of descriptions. |
| `coordination.primaryLatest` | `memory.latest`, `event.next`, `control.predicate`, `action.emit` | Remember auxiliary latest values; emit only on primary next once auxiliaries initialized. |
| `coordination.race` | `admission.exhaust`, `event.next`, `action.disconnect`, `action.emit` | Initially connect competitors; first next establishes winner, cancel others and forward winner; an earlier terminal can end race. Exhaust here means rejecting losing candidates after election, not implementing race via exhaustAll. |
| `coordination.zip` | `memory.fifo`, `event.next`, `control.count`, `action.emit` | Queue per input, release one tuple when all queues nonempty, complete when no further tuple is possible. |
| `lifetime.complete` | `event.complete` | Use successful completion of the designated connection as trigger. |
| `lifetime.count` | `control.count` | Compare named counter or index with configured limit. |
| `lifetime.empty` | `control.count`, `control.predicate` | Test no source or matching values at the specified decision point; distinguish from emitted undefined. |
| `lifetime.error` | `event.error` | Use failure of designated connection as trigger. |
| `lifetime.exactlyOne` | `control.count`, `control.predicate` | Require exactly one applicable value; second match can fail early; final validation on completion. |
| `lifetime.head` | `control.count` | Measure/select positions from the beginning; no completion buffer needed for ordinary prefix selection. |
| `lifetime.predicate` | `control.predicate` | Evaluate configured guard at declared phase/index. |
| `lifetime.reconnect` | `action.disconnect`, `action.connect` | End old execution and establish a new connection to the same description if permitted; not a restart of a terminal Subject. |
| `lifetime.shortCircuit` | `control.predicate`, `action.emit`, `action.disconnect` | When result becomes determined, emit prescribed result/terminal and close owned upstream connection. |
| `lifetime.signal` | `control.signal`, `event.next` | Use next of designated control as trigger; preserve role and terminal policy. |
| `lifetime.skip` | `control.predicate`, `action.emit` | Suppress while selected guard is true; emit only on the permitted branch, without implied early termination. |
| `lifetime.tail` | `memory.fifo`, `control.count`, `event.complete` | Retain tail-relative items with configured capacity; successful completion determines the final tail; earlier forwarding may occur for skipLast. |
| `lifetime.take` | `control.predicate`, `action.emit`, `action.disconnect` | Emit selected values and, when terminating guard is reached, close upstream; tail variants can instead release on completion. |
| `observation.complete` | `event.complete`, `action.observe` | Run configured observation on successful completion, in the defined phase. |
| `observation.error` | `event.error`, `action.observe` | Run configured observation on error, in the defined phase. |
| `observation.finalize` | `event.finalize`, `action.observe` | Run cleanup/inspection at teardown for all termination reasons. |
| `observation.next` | `event.next`, `action.observe` | Run inspection on next before forwarding if the hook succeeds. |
| `observation.subscribe` | `event.subscribe`, `action.observe` | Observe connection opening before upstream connection as specified. |
| `observation.unsubscribe` | `event.unsubscribe`, `action.observe` | Observe early unsubscribe; normal complete/error are not this tap hook. |
| `protocol.decode` | `representation.decode`, `action.emit` | Interpret notification value, emit actual signal; terminal decoded signal closes destination. |
| `protocol.encode` | `representation.encode`, `action.emit`, `event.next`, `event.error`, `event.complete` | Encode each source notification as next value; terminal encoded value followed by successful completion. |
| `recovery.fail` | `event.error`, `action.emit` | Emit error with configured error value/factory on contract violation; terminal, not a data value. |
| `recovery.replace` | `event.error`, `action.project`, `action.disconnect`, `action.connect` | Select replacement description on failure/deadline, close old execution and connect replacement; may rethrow. |
| `recovery.resume` | `event.error`, `event.complete`, `admission.concat`, `action.connect` | On error or completion, advance to next configured source and suppress prior failure. |
| `scheduling.connection` | `action.schedule`, `action.connect` | Schedule upstream subscription; cancellation before due time prevents connection. |
| `scheduling.notification` | `action.schedule`, `action.emit` | Schedule next/error/complete forwarding; cancel pending deliveries on teardown; preserve scheduler ordering. |
| `sharing.broadcast` | `action.route`, `event.next`, `event.error`, `event.complete` | Route upstream notifications to attached consumers of one execution; define connector and terminal behavior. |
| `sharing.current` | `memory.latest`, `event.subscribe`, `action.emit` | On eligible subscription, emit current/initial value; BehaviorSubject terminal behavior is distinct from ReplaySubject. |
| `sharing.last` | `memory.latest`, `event.complete`, `action.emit` | Retain latest value, release only on successful completion; AsyncSubject terminal/cache semantics remain explicit. |
| `sharing.manual` | `control.signal`, `action.connect`, `action.disconnect` | Open connection on explicit external connect command; close via returned connection handle. Signal here denotes a control input, not necessarily an Observable notifier. |
| `sharing.refCount` | `event.subscribe`, `event.finalize`, `control.count`, `action.connect`, `action.disconnect` | Track consumer connections; establish upstream at first consumer; eligible last-consumer departure may disconnect/reset. |
| `sharing.replay` | `memory.all`, `control.count`, `control.time`, `event.subscribe`, `action.emit` | Retain bounded ordered history by size/age and deliver to eligible late subscribers; then live delivery and terminal policy. |
| `sharing.reset` | `event.error`, `event.complete`, `event.finalize`, `control.count`, `control.signal`, `action.reset`, `action.disconnect` | Select connector reset condition; optional notifier delays reset; upstream disconnect depends on reason/configuration. |
| `sharing.scoped` | `event.subscribe`, `action.project`, `action.connect`, `action.disconnect` | Create selector-scoped shared connection, connect result before upstream; owner teardown closes scope. |
| `timing.audit` | `event.next`, `memory.latest`, `admission.exhaust`, `action.connect`, `control.signal`, `action.emit`, `action.disconnect`, `action.reset` | Remember every source value, open duration only if idle, release pending latest on duration next, clear; source completion can wait for active duration. |
| `timing.clock` | `representation.clock`, `action.project` | Read clock and attach timestamp through projection. |
| `timing.deadline` | `control.time`, `action.schedule`, `admission.switch`, `action.disconnect`, `event.error`, `action.emit` | Install first/each deadline; reset relevant deadline on next; expiry cancels source and errors or connects fallback under recovery policy. |
| `timing.debounce` | `event.next`, `memory.latest`, `admission.switch`, `action.connect`, `control.signal`, `action.disconnect`, `action.emit`, `action.reset`, `event.complete` | Replace duration per next; release pending latest on current duration next; flush pending on source completion. |
| `timing.delay` | `event.next`, `admission.merge`, `action.connect`, `control.signal`, `action.emit`, `action.disconnect` | Open a duration per value; emit that value on duration next; duration completion alone does not release in delayWhen v7. |
| `timing.elapsed` | `representation.clock`, `memory.latest`, `action.project` | Read clock, subtract previous reading (initialized at subscription), update reading and attach interval. |
| `timing.sample` | `event.next`, `memory.latest`, `control.signal`, `action.emit`, `action.reset` | Source next remembers; sampling-control next releases latest unsampled value and clears pending flag. |
| `timing.throttle` | `event.next`, `memory.latest`, `admission.exhaust`, `action.connect`, `control.signal`, `action.emit`, `action.reset` | Gate admission while duration active; leading/trailing configure release; trailing can start a new duration; preserve completion rules. |
| `value.accumulate` | `memory.fold`, `event.next`, `action.project` | Update state from current state/input via reducer; define seed and whether output occurs per update or on completion. |
| `value.aggregate` | `memory.fold`, `event.complete`, `action.emit` | Reduce to a summary; release at completion; reducer, seed and empty policy determine result. |
| `value.annotate` | `action.project` | Project value into metadata-bearing result; clock or other context supplied by other choices. |
| `value.compare` | `control.predicate`, `action.project` | Use specified comparator and comparison roles; equality or ordering, not automatically the same predicate. |
| `value.deduplicate` | `control.predicate`, `action.emit` | Forward only nonduplicate keys; history policy determines comparison scope, update and reset. |
| `value.historyAll` | `memory.all`, `action.reset` | Retain seen-key set; optional flush resets it. |
| `value.historyLast` | `memory.latest` | Retain last relevant value or key; update on the configured event (e.g. last emitted vs last received). |
| `value.project` | `action.project` | Evaluate function or constant with configured arguments and evaluation phase. |
| `value.quantify` | `memory.fold`, `control.predicate`, `action.emit` | Evaluate logical property via state and guard; short-circuit or completion decides when to emit. |
| `value.select` | `control.predicate`, `action.emit` | Emit matching value or selected result; position/property variants need their specific projection and guard. |
| `value.supplement` | `action.emit` | Emit configured extra value(s) at the specified phase; prepend/append/default differ in trigger. |
| `value.suppress` | `event.next`, `event.error`, `event.complete`, `action.emit` | Do not emit next; forward error/complete unchanged. |

## 6. Operator profiles and collision audit

See [NORMALIZED-ATLAS.md](NORMALIZED-ATLAS.md) and [normalization.json](normalization.json). All 114 rows preserve the original topology, M01 policy references, behavior and import path; each receives the normalized term set and references to its recipes. A term set alone does not determine a unique operator.

For example, coordination.latest and coordination.primaryLatest use the same core terms but differ in **which input triggers output**. Likewise, min, max and count share aggregate vocabulary but use different reducers, seeds and empty-source behavior. The same event/control vocabulary handles both retry and repeat without equating their trigger.

The original topology + M01 policy sets already have 14 multi-name signature groups; the normalized term-set representation is not intended to eliminate those distinctions. Aliases can be equivalent, while overloads and parameterized behaviors can differ. Recipe roles and operator contracts must survive normalization.

## 7. Validation and scope

The M02 validation compares the checked-in M01 policy inventory with the rule mapping; checks every normalized reference, all 114 operator names, every preserved M01 row and every derived term set. All 29 named terms are used. Run `node verify.mjs && node verify-normalization.mjs`.

Coverage is not semantic verification. The M01 atlas is unchanged; M02 does not claim completeness of a runnable calculus, minimality or RxJS parity. M03 should define legal policy combinations, required operands, control-source and connection ownership, ordered event transitions and teardown. M04 can define composition laws under explicit observational assumptions. M05/M06 can implement and verify against the tagged RxJS suite.

### Upstream reference implementations inspected for selected edge cases

- [audit.ts](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/audit.ts)
- [throttle.ts](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/throttle.ts)
- [debounce.ts](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/debounce.ts)
- [sample.ts](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/sample.ts)
- [delayWhen.ts](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/delayWhen.ts)
- [share.ts](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/share.ts)
- [shareReplay.ts](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/shareReplay.ts)
- [retry.ts](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/retry.ts)
- [repeat.ts](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/repeat.ts)
- [tap.ts](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/tap.ts)
- [groupBy.ts](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/groupBy.ts)
- [publishReplay.ts](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/publishReplay.ts)
