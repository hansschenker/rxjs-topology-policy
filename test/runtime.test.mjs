import test from 'node:test';
import assert from 'node:assert/strict';
import { Observable, Subject, of, EMPTY, NEVER, defer, throwError, lastValueFrom, toArray, concat, take } from 'rxjs';
import { TestScheduler } from 'rxjs/testing';
import { compilePolicy, compileRecipe, describePolicy, operator, flatten, flatMapWith, effect, bufferWith, windowWith, takeWith, skipWith, reconnectWith, observeWith, finalizeWith, produce, consume } from '../src/index.mjs';

const collect = source => lastValueFrom(source.pipe(toArray()));
const virtual = work => new TestScheduler((actual,expected)=>assert.deepEqual(actual,expected)).run(work);

test('function-first description is lazy, cold, and independently connected',async()=>{
  let connections=0,projections=0,finalizations=0;
  const source=defer(()=>{connections++;return of(1,2)});
  const result=source.pipe(flatMapWith(value=>{projections++;return of(value*2)},'switch'),finalizeWith(()=>finalizations++));
  assert.deepEqual([connections,projections,finalizations],[0,0,0]);
  assert.deepEqual(await collect(result),[2,4]);
  assert.deepEqual(await collect(result),[2,4]);
  assert.deepEqual([connections,projections,finalizations],[2,4,2]);
});

test('switch cancels prior inner and waits for current inner completion',()=>{
  virtual(({hot,cold,expectObservable,expectSubscriptions})=>{
    const outer=hot('a---b-------|');
    const a=cold('--x---y---|'),b=cold('--z--|');
    const result=outer.pipe(effect(v=>v==='a'?a:b,'switch'));
    expectObservable(result).toBe('--x---z-----|');
    expectSubscriptions(a.subscriptions).toBe('^---!');
    expectSubscriptions(b.subscriptions).toBe('----^----!');
  });
});

test('concat delays projection, exhaust skips projection, merge respects capacity',()=>{
  for(const [policy,options,expected] of [['concat',{},[1,2,3]],['exhaust',{},[1]],['merge',{concurrency:1},[1,2,3]]]){
    const source=new Subject(), inners=new Map(), invoked=[], observed=[];
    source.pipe(flatMapWith(v=>{invoked.push(v);const inner=new Subject();inners.set(v,inner);return inner},policy,options)).subscribe(v=>observed.push(v));
    source.next(1);source.next(2);source.next(3);source.complete();
    assert.deepEqual(invoked,[1]);
    inners.get(1).next(1);inners.get(1).complete();
    if(policy!=='exhaust'){inners.get(2).next(2);inners.get(2).complete();inners.get(3).next(3);inners.get(3).complete()}
    assert.deepEqual(invoked,expected);assert.deepEqual(observed,expected);
  }
});

test('flatten operates on inner descriptions; merge and switch semantics',async()=>{
  assert.deepEqual(await collect(of(of(1,2),of(3)).pipe(flatten('merge'))),[1,2,3]);
  assert.deepEqual(await collect(of(of(1,2),of(3)).pipe(flatten('switch'))),[1,2,3]);
});

test('same boundary policy produces arrays or live substreams',async()=>{
  assert.deepEqual(await collect(of(1,2,3,4,5).pipe(bufferWith({kind:'count',size:2}))),[[1,2],[3,4],[5]]);
  const windows=of(1,2,3,4,5).pipe(windowWith({kind:'count',size:2}),flatMapWith(w=>w.pipe(toArray()),'merge'));
  assert.deepEqual(await collect(windows),[[1,2],[3,4],[5]]);
});

test('bufferWhen ignores closing completion; windowWhen reacts to closing completion',async()=>{
  assert.deepEqual(await collect(of(1,2).pipe(bufferWith({kind:'when',closing:()=>EMPTY}))),[[1,2]]);
  let calls=0;
  const windows=of(1,2).pipe(windowWith({kind:'when',closing:()=>calls++===0?EMPTY:NEVER}),flatMapWith(w=>w.pipe(toArray()),'merge'));
  assert.deepEqual(await collect(windows),[[],[1,2]]);
});

test('takeUntil connects control first, synchronous notifier prevents source connection',async()=>{
  let connected=0;
  const src=defer(()=>{connected++;return of(1)});
  assert.deepEqual(await collect(src.pipe(takeWith({kind:'signal',notifier:of(0)}))),[]);
  assert.equal(connected,0);
  assert.deepEqual(await collect(src.pipe(takeWith({kind:'signal',notifier:EMPTY}))),[1]);
  assert.equal(connected,1);
  assert.deepEqual(await collect(of(1,2,3).pipe(skipWith({kind:'head',count:1}))),[2,3]);
});

test('debounce time honors scheduler and completion flush',()=>{
  virtual(({cold,expectObservable})=>{
    const src=cold('a-b------c|');
    expectObservable(src.pipe(operator('timing',{mode:'debounce',control:'time'},{duration:3}))).toBe('-----b----(c|)');
  });
});

test('retry reconnects after error; repeat counts total executions',async()=>{
  let attempts=0;
  const source=defer(()=>++attempts===1?throwError(()=>Error('retry')):of(42));
  assert.deepEqual(await collect(source.pipe(reconnectWith('error',{kind:'budget',count:1}))),[42]);assert.equal(attempts,2);
  assert.deepEqual(await collect(of(1).pipe(reconnectWith('complete',{kind:'budget',count:3}))),[1,1,1]);
});

test('explicit undefined seed/default are different from omission',async()=>{
  const reducer=(s,v)=>[s,v];
  const fold=seed=>operator('fold',{mode:'running',reduction:'custom'},seed?{reducer,seed:undefined}:{reducer});
  assert.deepEqual(await collect(of(1).pipe(fold(false))),[1]);
  assert.deepEqual(await collect(of(1).pipe(fold(true))),[[undefined,1]]);
  const first=operands=>operator('query',{mode:'first',result:'value'},operands);
  assert.deepEqual(await collect(EMPTY.pipe(first({defaultValue:undefined}))),[undefined]);
  await assert.rejects(collect(EMPTY.pipe(first({}))),{name:'EmptyError'});
});

test('shared connector uses one upstream and replay; refCount closes last connection',()=>{
  let opened=0,closed=0;
  const input=new Subject(), source=new Observable(sub=>{opened++;const inner=input.subscribe(sub);return()=>{closed++;inner.unsubscribe()}});
  const shared=source.pipe(operator('distribution',{mode:'automatic',connector:'replay'},{bufferSize:1,refCount:true}));
  const a=[],b=[];
  const s1=shared.subscribe(v=>a.push(v));input.next(1);const s2=shared.subscribe(v=>b.push(v));input.next(2);
  assert.equal(opened,1);assert.deepEqual(a,[1,2]);assert.deepEqual(b,[1,2]);
  s1.unsubscribe();assert.equal(closed,0);s2.unsubscribe();assert.equal(closed,1);
});

test('partition returns separate descriptions without implicit sharing',async()=>{
  let opened=0;
  const source=defer(()=>{opened++;return of(1,2,3)});
  const split=compilePolicy('routing',{mode:'complement'},{predicate:v=>v%2===0});
  const [evens,odds]=split.apply(source);
  assert.deepEqual(await collect(evens),[2]);assert.deepEqual(await collect(odds),[1,3]);assert.equal(opened,2);
});

test('manual distribution returns connectable; explicit connection controls execution',()=>{
  let opened=0;const input=new Subject();const source=defer(()=>{opened++;return input});
  const compiled=compilePolicy('distribution',{mode:'manual',connector:'subject'});
  const connected=compiled.apply(source),seen=[];
  const sub=connected.subscribe(v=>seen.push(v));assert.equal(opened,0);
  const connection=connected.connect();input.next(7);assert.equal(opened,1);assert.deepEqual(seen,[7]);connection.unsubscribe();sub.unsubscribe();
});

test('protocol encoding/decoding and observation preserve terminal distinction',async()=>{
  const boom=Error('boom'),source=concat(of(1),throwError(()=>boom)),events=[];
  const encoded=source.pipe(observeWith({next:()=>events.push('next'),error:()=>events.push('error'),finalize:()=>events.push('finalize')}),operator('protocol',{direction:'encode'}));
  const notifications=await collect(encoded);
  assert.deepEqual(notifications.map(n=>n.kind),['N','E']);assert.equal(notifications[1].error,boom);
  assert.deepEqual(events,['next','error','finalize']);
  await assert.rejects(collect(of(...notifications).pipe(operator('protocol',{direction:'decode'}))),err=>err===boom);
});

test('symbolic recipes bind at compile time; project is invoked only during execution',async()=>{
  let calls=0;const fn=v=>{calls++;return v+1};
  const recipe=describePolicy('project',{form:'function'},{project:fn});
  recipe.operands.project.ref='increment';
  assert.throws(()=>compileRecipe(recipe,{}),/missing binding/);
  assert.throws(()=>compileRecipe(recipe,{increment:2}),/expected projection/);
  const compiled=compileRecipe(recipe,new Map([['increment',fn]]));
  assert.equal(calls,0);assert.deepEqual(await collect(compiled.apply(of(1,2))),[2,3]);assert.equal(calls,2);
});

test('production and consumption have explicit result kinds',async()=>{
  let calls=0;
  const source=produce('factory',{factory:()=>{calls++;return of(9)}});
  assert.equal(calls,0);
  assert.equal(await consume('firstValue')(source),9);
  assert.equal(calls,1);
  const seen=[];const sub=consume('subscribe',{consumer:v=>seen.push(v)})(produce('values',{values:[1,2]}));
  assert.ok(sub.closed);assert.deepEqual(seen,[1,2]);
});

test('invalid runtime operands fail before source connection',()=>{
  assert.throws(()=>bufferWith({kind:'count',size:'2'}),/expected count/);
  assert.throws(()=>flatMapWith(v=>of(v),'switch',{concurrency:2}),/unexpected operand/);
  assert.throws(()=>operator('routing',{mode:'complement'},{predicate:()=>true}),/expected operator/);
});
