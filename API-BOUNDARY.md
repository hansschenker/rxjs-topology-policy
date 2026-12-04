# API boundary — RxJS 7.8.2

Created by Hans Schenker with the help of OpenAI ChatGPT (GPT-6.2).

The complete pipeable atlas is the primary inventory. Other public workflow functions are classified separately so root static names do not inflate the operator count.

## Root static sources and combinators

| API | Topology | Policy |
| --- | --- | --- |
| animationFrames | Production | source.timer |
| bindCallback | Production | source.callback |
| bindNodeCallback | Production | source.callback |
| combineLatest | Combination | coordination.latest |
| concat | Combination | coordination.concat |
| connectable | Distribution | sharing.broadcast, sharing.manual, sharing.reset |
| defer | Production | source.factory |
| empty / EMPTY | Production | source.empty |
| forkJoin | Combination | coordination.finalValues |
| from | Production | source.adapt, source.sequence |
| fromEvent | Production | source.event |
| fromEventPattern | Production | source.event |
| generate | Production | source.sequence |
| iif | Production | source.conditional, source.factory |
| interval | Production | source.timer |
| merge | Combination | coordination.merge |
| never / NEVER | Production | source.never |
| of | Production | source.value |
| onErrorResumeNext | Combination | coordination.concat, recovery.resume |
| pairs | Production | source.sequence |
| partition | Distribution + Transformation | value.select; no implicit sharing |
| race | Combination | coordination.race |
| range | Production | source.sequence |
| throwError | Production | source.error |
| timer | Production | source.timer |
| using | Production | source.resource, lifetime.complete |
| zip | Combination | coordination.zip |
| scheduled | Production | source.adapt, scheduling.connection, scheduling.notification |

Source adaptation depends on input kind and scheduler. The table includes legacy functions and constants. The 12 source choices and coordination.finalValues are not included in the pipeable policy count.

## Other architectural roles

| API | Role |
| --- | --- |
| Observable constructor | Production / producer description |
| Subject | Distribution and imperative input bridge; sharing.broadcast |
| BehaviorSubject | Distribution; sharing.broadcast, sharing.current |
| ReplaySubject | Distribution; sharing.broadcast, sharing.replay |
| AsyncSubject | Distribution; sharing.broadcast, sharing.last |
| ConnectableObservable / connectable | Distribution; manual connection |
| GroupedObservable | Windowing + routing; keyed groups |
| subscribe / forEach | Consumption; observe values, manage lifecycle |
| firstValueFrom / lastValueFrom / legacy toPromise | Consumption plus value selection; Promise interop |
| Subscription / Subscriber / unsubscribe | Connection ownership and lifetime |
| queueScheduler / asapScheduler / asyncScheduler / animationFrameScheduler / VirtualTimeScheduler | Scheduling; execution context and clock (legacy aliases queue/asap/async/animationFrame) |
| Notification / NotificationKind | Protocol representation |
| pipe | Composition, not a dataflow operator itself |
| identity / noop / isObservable / observable / config / error classes / type exports | Supporting infrastructure, not pipeable operators |

Auxiliary package entry points (rxjs/ajax, rxjs/fetch, rxjs/webSocket, rxjs/testing) are outside the root/subpath inventory. Examples: ajax and fromFetch are sources; webSocket provides a bidirectional communication source/sink; TestScheduler provides virtual-time verification. Their full API surfaces are not audited here.
