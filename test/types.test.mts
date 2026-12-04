import { of, type Observable, type OperatorFunction } from 'rxjs';
import { flatten, flatMapWith, effect, bufferWith, windowWith, takeWith, reconnectWith } from '../src/index.mjs';

const result: Observable<string> = of(1,2).pipe(flatMapWith((n:number)=>of(String(n)),'switch'));
const flattened: Observable<number> = of(of(1)).pipe(flatten<number>('merge'));
const buffered: Observable<number[]> = of(1).pipe(bufferWith<number>({kind:'count',size:2}));
const windowed: Observable<Observable<number>> = of(1).pipe(windowWith<number>({kind:'signal',notifier:of(true)}));
const guarded: Observable<number> = of(1).pipe(takeWith<number>({kind:'predicate',predicate:n=>n>0}));
const reconnected: OperatorFunction<number,number> = reconnectWith<number>('error',{kind:'budget',count:2});
const effects: Observable<number> = of(1).pipe(effect((n:number)=>of(n+1),'concat'));
// @ts-expect-error count boundary requires size
bufferWith<number>({kind:'count'});
// @ts-expect-error windows cannot use toArray completion boundary
windowWith<number>({kind:'completion'});
// @ts-expect-error unknown policy
effect((n:number)=>of(n),'latest');
// @ts-expect-error invalid projection result (not an ObservableInput)
flatMapWith((n:number)=>n+1,'switch');
void [result,flattened,buffered,windowed,guarded,reconnected,effects];
