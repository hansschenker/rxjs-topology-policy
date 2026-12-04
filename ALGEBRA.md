# M04 — Algebra of Typed Topologies and Policies

Created by Hans Schenker with the help of OpenAI ChatGPT (GPT-6.2).

> Learn the topology. Select a policy. Compose only under valid laws.

## 1. Semantic objects

A source is a description of a dataflow. A pipeable operator is a typed function from one description to another. Composition applies descriptions, not executions. The semicolon notation p ; q means q(p(source)). A compiled result of kind producer, consumer, routing or connectable is not automatically interchangeable with an ordinary unary operator. Branches, connection handles and sinks require explicit wiring.

For a fixed type T, endomorphisms Observable<T> → Observable<T> under ordinary function composition form a monoid (identity and associativity). With multiple types, the typed description functions form a category under composition (subject to compatible types). This is a statement about the description functions, not a claim that all RxJS behaviors form a group or that all combinators commute. At the execution level, an equivalence must declare which observations are preserved.

| Level | Observations |
| --- | --- |
| V | Ordered next values (ignores time and terminal signals). |
| N | Timed next, error and complete events, with errors compared by an agreed representation. |
| L | N plus named external source/inner connection intervals and cancellation; not internal Subscriber identity. |
| E | L plus explicitly observed order and timing of user callbacks/effects. |

These are nested observation criteria for a fixed environment and observation interface. The same source descriptions, subscriptions, scheduler, external stimuli and configuration must be used on each side. Unsubscription is not complete. Silence is not completion. Equality of references is not equivalence.

## 2. Conditional laws

Each row states a law, conditions and a proof sketch. These are reviewable mathematical arguments and executable regression obligations, not machine-checked universal proofs. No automatic rewrite optimizer is enabled.

| ID | Law | Assumptions | Level | Argument |
| --- | --- | --- | --- | --- |
| A01 Identity | `id ; p ≡ p ≡ p ; id` | Well-typed pure identity on ordinary Observable-to-Observable functions; exclude intermediate graph identity. | N,L | Identity does not alter the outer protocol or upstream ownership. Composition just passes the description to p. |
| A02 Associativity of description composition | `(p ; q) ; r ≡ p ; (q ; r)` | Type-compatible ordinary unary functions; fixed function instances and application order; no evaluation introduced by grouping. | N,L,E | Both parenthesizations apply the same functions in the same order: r(q(p(source))). No claim about reordering merge or concat dataflows. |
| A03 Map identity | `map(id) ≡ id` | Pure total unary identity; compare source and destination signals, not intermediate Subscriber identity. | N,L | Each next is forwarded with its value; terminal signals propagate. |
| A04 Map fusion | `map(f) ; map(g) ≡ map(g ∘ f)` | Pure total value-only projections; do not depend on index, this, wall time, external state, or reentrant effects. | N,L | For each next(x), both evaluate g(f(x)); complete/error propagate. |
| A05 Filter fusion | `filter(p) ; filter(q) ≡ filter(x => p(x) && q(x))` | Pure total value-only predicates; short-circuit &&; no dependence on filtered index or mutable state. | N,L | A value passes both exactly when p and q are true; both evaluate q only for p-matches. |
| A06 Prefix bound | `take(n) ; take(m) ≡ take(min(n,m))` | n,m nonnegative safe integers; compare source-to-sink, not intermediate connections; no external inspection of internal subscriber graph. | N,L | At most min(n,m) values are forwarded; close source at that limit or source termination; zero connects to neither original source. |
| A07 Prefix suppression | `skip(n) ; skip(m) ≡ skip(n+m)` | n,m nonnegative safe integers and safe sum; no external inspection of internal subscriber graph. | N,L | Exactly the first n+m values are suppressed, or all available values if fewer. |
| A08 Seeded final fold | `scan(f,s) ; last() ≡ reduce(f,s)` | Nonempty successfully completing source; pure total reducer with same index convention; only compare output notifications and original source connection. | N,L | Both update the same accumulator; the final scan state is selected at successful completion. |
| A09 Protocol round-trip | `materialize() ; dematerialize() ≡ id` | Well-formed Observable protocol; no intervention between encode/decode; compare external notifications, not internal terminal encoding or teardown ordering. | N | Encoded next/error/complete are decoded to original next/error/complete; decode closes at the encoded terminal. |
| A10 Unbounded merge derivation | `mergeMap(f) ≡ map(f) ; mergeAll()` | Unbounded concurrency, pure total referentially transparent projection returning equivalent cold descriptions; no synchronous reentrant source emissions; no legacy result selector. | N | Every outer next describes one inner and admits it immediately; output is the merge of those inner signals. No claim for finite capacity or effectful f. |
| A11 Concat associativity | `concat(concat(a,b),c) ≡ concat(a,concat(b,c))` | Finite cold independent sources; no scheduler parameter, reentrant actions, or observation of intermediate graph; no mutation from description construction. | N,L | A, B, C connect in order; an error prevents later connections. |
| A12 Constant projection specialization | `mapTo(k) ≡ map(() => k)` | Constant value is captured at description construction; compare next and terminal signals, not function identity. | N,L | Both emit k for each input next. |
| A13 Concat admission specialization | `concatMap(f) ≡ mergeMap(f,1)` | Same projection, no legacy result selector; RxJS 7.8.2 defines concatMap via mergeMap with concurrency 1. | N,L,E | Both use the same bounded merge implementation, so admission/projection timing matches. |
| A14 Concat inner specialization | `concatAll() ≡ mergeAll(1)` | Same higher-order input and RxJS 7.8.2 implementations. | N,L,E | concatAll delegates to mergeAll with capacity one. |
| A15 Policy compilation homomorphism (by construction) | `compile(p ; q) = compose(compile(p),compile(q))` | Only operator-kind compiled results with compatible ports. Compose means ordered description application, not optimization or new source connection. | N,L,E | The implementation applies the two native adapter functions in sequence; no operator is executed until connection. |

The monoid/category interpretation applies to operator descriptions; policies such as switch, merge, concat and exhaust represent different admission semantics and should not be identified simply because they share a topology. Time must come from the source/control stream or scheduler. Sharing changes the connection owner.

## 3. Counterexamples: where an apparent law fails

| ID | Apparent equivalence | Why it fails |
| --- | --- | --- |
| C01 Fused concat vs eager map | `concatMap(f) ≠ map(f) ; concatAll()` | Queued outer values invoke f at different times. |
| C02 Fused exhaust vs eager map | `exhaustMap(f) ≠ map(f) ; exhaustAll()` | Rejected outer work never invokes f in exhaustMap. |
| C03 Indexed filter fusion | `filter(p) ; filter(q) ≠ filter(p && q)` | q's index in the second filter counts only values admitted by p. |
| C04 Empty final fold | `scan(f,s) ; last() ≠ reduce(f,s)` | An empty source yields EmptyError for last; seeded reduce emits its seed. |
| C05 Moving sharing across projection | `map(f) ; share() ≠ share() ; map(f)` | Projection effects execute once per upstream value vs once per consumer. |
| C06 Scheduling targets | `subscribeOn(s,d) ≠ observeOn(s,d)` | The former delays opening upstream; the latter schedules downstream notifications. |
| C07 Boundary completion | `bufferWhen(f) and windowWhen(f) do not have identical boundary rules` | The closing notifier's completion reopens windows but does not close buffers. |
| C08 Flattening policies | `switchMap(f) ≠ concatMap(f)` | Overlap causes cancellation versus queuing. |
| C09 Protocol encoding is not an inspection | `materialize() ≠ tap(observer)` | Terminal error becomes an ordinary notification value and completion after encoding. |
| C10 Retry and repeat | `retry(1) ≠ repeat(1)` | Different terminal triggers and count meanings. |
| C11 Zero-count vs empty error | `take(0) ≠ first()` | take(0) completes without connection; first may error after empty completion. |
| C12 Noncommutative composition | `map(f) ; filter(p) ≠ filter(p) ; map(f)` | The predicate observes different values. |

A03–A14 use restricted domains. In particular, map/filter fusion is not a rewrite rule for arbitrary user functions or effectful Observables. A08 excludes empty completion. A10 excludes bounded admission and reentrant projection. Algebra does not erase errors, time, projection invocation, ownership or cancellation.

## 4. Derivation from topology and policy

- Dynamic Expansion + Flattening + admission.merge → mergeMap; capacity 1 gives the concatMap specialization.
- Flattening + admission.merge + capacity 1 → concatAll.
- Transformation + action.project + constant → mapTo.
- Buffering and Windowing reuse boundary choices, but the output shape and closing terminal rules are separate; no general buffer/window equivalence follows.
- Feedback + terminal event + reconnect action → retry/repeat according to trigger, budget and delay/notifier configuration. Count semantics must remain explicit.
- Distribution + connector/ownership choices → share, shareReplay, connect, manual connectables; changing the position of distribution can change how many times effects execute.

M05's compiler dispatch is a construction rule. It delegates fused projections to the native implementation. It does not perform algebraic optimization. The executable compose helper only accepts operator-kind outputs and preserves the order of application.

## 5. Validation

[algebra.json](algebra.json) is the machine-readable law and counterexample catalogue. [test/algebra.test.mjs](test/algebra.test.mjs) exercises every ID; [verify-algebra.mjs](verify-algebra.mjs) ensures the catalogue and test IDs agree. These regression witnesses are not formal proofs over arbitrary JavaScript or all schedules. See also [VERIFICATION.md](VERIFICATION.md) for M06's profile-based differential tests.

Reference source: [concatMap](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/concatMap.ts), [concatAll](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/concatAll.ts), [mergeInternals](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/mergeInternals.ts), [exhaustMap](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/exhaustMap.ts), [share](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/share.ts).


## 6. Acceptance

All 27 law/counterexample regressions passed in the [successful native CI run](https://github.com/hansschenker/rxjs-topology-policy/actions/runs/47344492018). This accepts the declared M04 catalogue and finite regression scope, not a universally verified rewrite system.
