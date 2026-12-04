import test from 'node:test';
import assert from 'node:assert/strict';
import * as rx from 'rxjs';
import * as native from 'rxjs/operators';
import { TestScheduler } from 'rxjs/testing';
import data from '../grammar.json' with { type: 'json' };
import { compilePolicy } from '../src/index.mjs';

const cases = new Map(Object.entries(data.grammar.families).flatMap(([family,bs])=>bs.map(b=>[b.id,{family,...b}])));
const scenarios = ['finite','empty','error','cancel'];
// Prefer the subpath for colliding legacy names; use root only for root-only profiles.
const nativeOperator = profile => profile.imports.includes('rxjs/operators') ? native[profile.name] : rx[profile.name];
const has=(o,k)=>Object.hasOwn(o,k);

// Compare public protocol and named external connections, not internal object identity.
// No shared fixture object or scheduler survives from one side to the other.
const normalize = v => {
  if(v instanceof Error)return {error:v.name,message:v.message,...(v.info?{info:normalize(v.info)}:{})};
  if(v===undefined)return {$undefined:true};
  if(typeof v==='number'&&!Number.isFinite(v))return {$number:String(v)};
  if(Array.isArray(v))return v.map(normalize);
  if(v&&typeof v==='object')return Object.fromEntries(Object.keys(v).sort().map(k=>[k,normalize(v[k])]));
  return v;
};

function runFixture(profile,b,scenario,full,useCompiler){
  const trace=[];
  const scheduler=new TestScheduler((actual,expected)=>assert.deepEqual(actual,expected));
  const record=(...args)=>trace.push([scheduler.frame,...args.map(normalize)]);
  scheduler.run(({cold})=>{
    const c=b.choices,name=profile.name;
    const root=new rx.Subscription();
    const end=scenario==='cancel'?6:28;
    const tracked=(label,marbles,values,error='fixture-error')=>cold(marbles,values,error).pipe(native.tap({
      subscribe:()=>record('connect',label),
      finalize:()=>record('close',label)
    }));
    const sourceMarbles=scenario==='empty'?'--|':scenario==='error'?'-a-b-c--#':'-a-b-c--d-e---|';
    const sourceValues={a:1,b:2,c:2,d:3,e:4};
    let source=tracked('source',sourceMarbles,sourceValues);
    if(name==='pluck'||name==='distinctUntilKeyChanged')source=tracked('source',sourceMarbles,{a:{x:1},b:{x:2},c:{x:2},d:{x:3},e:{x:4}});
    if(name==='dematerialize')source=tracked('source',sourceMarbles,{a:rx.Notification.createNext(1),b:rx.Notification.createNext(2),c:rx.Notification.createNext(3),d:rx.Notification.createComplete(),e:rx.Notification.createNext(9)});
    const makeInner=(value,label='inner')=>tracked(label+':'+value,'--x-y-|',{x:value*10,y:value*10+1});
    const aux=()=>tracked('aux','--x--y---z|',{x:10,y:20,z:30});
    const notifier=()=>tracked('notifier','----x---y----|',{x:1,y:2});
    let serial=0;
    const duration=()=>tracked('duration:'+(serial++),'---x|',{x:0});
    const project=(value,index)=>{record('project',value,index);return makeInner(value)};
    const predicate=(value,index)=>{record('predicate',value,index);return value<3};
    const queryPredicate=(value,index)=>{record('predicate',value,index);return value===3};
    const reduce=(state,value,index)=>{record('reduce',state,value,index);return state+value};
    const cmp=(a,b)=>a-b;
    const values={
      project:(value,index)=>{record('project',value,index);return value*2},
      value:undefined,path:['x'],predicate,reducer:reduce,seed:0,comparator:cmp,keySelector:v=>v%2,key:'x',
      count:2,index:2,defaultValue:undefined,notifier:notifier(),inputs:[aux()],other:aux(),
      values:[90,91],inner:makeInner(8,'constant'),size:2,startEvery:1,span:4,creationInterval:3,maxSize:2,
      scheduler,clock:scheduler,period:4,due:3,config:{leading:false,trailing:true},
      openings:tracked('openings','--x---y---|',{x:1,y:2}),
      closing:()=>duration(),duration:3,subscriptionDelay:tracked('subscription-delay','--x|',{x:0}),
      with:()=>tracked('fallback','-x-|',{x:99}),first:new Date(0),each:3,meta:'fixture',
      errorFactory:()=>new Error('empty'),effect:()=>record('effect','finalize'),
      hooks:{subscribe:()=>record('hook','subscribe'),next:v=>record('hook','next',v),error:e=>record('hook','error',e),complete:()=>record('hook','complete'),unsubscribe:()=>record('hook','unsubscribe'),finalize:()=>record('hook','finalize')},
      connector:()=>new rx.Subject(),selector:shared=>shared.pipe(native.map(x=>x*10)),
      initial:-1,bufferSize:2,windowTime:20,refCount:true,
      resetOnError:true,resetOnComplete:true,resetOnRefCountZero:true,
      inclusive:true,delay:2,resetOnSuccess:false,resultSelector:(a,b,oi,ii)=>[a,b,oi,ii],
      element:v=>v*2
    };
    if(b.family==='flatten'){
      if(c.input==='description')source=tracked('outer',sourceMarbles,Object.fromEntries(Object.entries(sourceValues).map(([key,value])=>[key,makeInner(value,'description:'+key)])));
      values.project=c.input==='state'?(state,value,index)=>{record('state-project',state,value,index);return tracked('state-inner:'+value,'--x|',{x:state+value})}:project;
      values.concurrency=2;
    }
    if(b.family==='feedback'){values.project=(v,i)=>{record('expand',v,i);return v<3?tracked('recursive:'+v,'--x|',{x:v+1}):rx.EMPTY};values.concurrency=2}
    if(b.family==='coordinate'){
      values.concurrency=1;
      values.project=(...xs)=>xs.join(':');
      if(c.inputs==='collected')source=tracked('outer',sourceMarbles,Object.fromEntries(Object.entries(sourceValues).map(([key,value])=>[key,makeInner(value,'collected:'+key)])));
      if(c.mode==='compareSequence'){values.other=tracked('comparison',sourceMarbles,sourceValues);values.comparator=(a,b)=>a===b}
    }
    if(b.family==='history')values.comparator=(a,b)=>a===b;
    if(b.family==='query'&&['firstMatch','unique','first','last'].includes(c.mode))values.predicate=queryPredicate;
    if(b.family==='query'&&c.mode==='allMatch')values.predicate=predicate;
    if(b.family==='group'&&c.boundary==='key'){values.key=v=>v%2;values.duration=()=>duration();values.connector=()=>new rx.Subject()}
    if(b.family==='group'&&c.boundary==='toggle')values.closing=opening=>tracked('closing:'+opening,'---x|',{x:0});
    if(b.family==='timing'&&c.control==='selector')values.duration=()=>duration();
    if(b.family==='reconnect'&&c.control==='notifier')values.notifier=events=>events.pipe(native.take(2));
    if(b.family==='reconnect'){values.count=2;values.delay=2}
    if(b.family==='recovery'&&c.action==='replace')values.selector=(e)=>{record('recover',e);return tracked('fallback','-x|',{x:99})};
    if(b.family==='deadline'&&c.fallback==='required')values.with=tracked('fallback','-x-|',{x:99});
    if(b.family==='distribution'&&c.mode==='refCount')source=native.publish()(source);
    if(b.family==='clock'&&c.measurement==='elapsed')values.scheduler=scheduler;
    if(b.family==='routing')values.predicate=v=>v%2===0;
    const required=Object.fromEntries(Object.keys(b.required).map(k=>[k,values[k]]));
    const optional=Object.fromEntries(Object.keys(b.optional).filter(k=>values[k]!==undefined||k==='defaultValue').map(k=>[k,values[k]]));
    // Options that belong only to legacy adapters are not fabricated for modern aliases.
    if(['mergeWith','concatWith'].includes(name)){delete optional.concurrency;delete optional.scheduler}
    if(['combineLatestWith','zipWith'].includes(name))delete optional.project;
    // The seed/default presence case is covered by focused M05 tests; undefined is a valid explicit default.
    const o=full?{...required,...optional}:required;
    const opt=k=>has(o,k)?[o[k]]:[];
    const reference=()=>{
      const f=nativeOperator(profile);
      switch(name){
        case 'map':return f(o.project,o.thisArg);
        case 'mapTo':return f(o.value);
        case 'pluck':return f(...o.path);
        case 'filter':case 'find':case 'findIndex':case 'every':case 'partition':return f(o.predicate,o.thisArg);
        case 'take':case 'skip':case 'takeLast':case 'skipLast':return f(o.count);
        case 'takeUntil':case 'skipUntil':return f(o.notifier);
        case 'takeWhile':return f(o.predicate,o.inclusive);
        case 'skipWhile':case 'single':case 'count':return f(o.predicate);
        case 'first':case 'last':return has(o,'defaultValue')?f(o.predicate,o.defaultValue):f(o.predicate);
        case 'elementAt':return f(o.index,...opt('defaultValue'));
        case 'defaultIfEmpty':return f(o.defaultValue);
        case 'throwIfEmpty':return f(o.errorFactory);
        case 'scan':case 'reduce':return f(o.reducer,...opt('seed'));
        case 'min':case 'max':return f(o.comparator);
        case 'distinct':return f(o.keySelector,o.flushes);
        case 'distinctUntilChanged':return f(o.comparator,o.keySelector);
        case 'distinctUntilKeyChanged':return f(o.key,o.comparator);
        case 'startWith':return f(...o.values,...opt('scheduler'));
        case 'endWith':return f(...o.values);
        case 'merge':return f(...o.inputs,...opt('concurrency'),...opt('scheduler'));
        case 'concat':return f(...o.inputs,...opt('scheduler'));
        case 'mergeWith':case 'concatWith':case 'combineLatestWith':case 'zipWith':case 'race':case 'raceWith':case 'onErrorResumeNext':case 'onErrorResumeNextWith':return f(...o.inputs);
        case 'combineLatest':return f(...o.inputs,...opt('project'));
        case 'withLatestFrom':case 'zip':return f(...o.inputs,...opt('project'));
        case 'combineAll':case 'combineLatestAll':case 'zipAll':return f(o.project);
        case 'sequenceEqual':return f(o.other,o.comparator);
        case 'mergeAll':return f(o.concurrency);
        case 'mergeMap':case 'flatMap':return has(o,'resultSelector')?f(o.project,o.resultSelector,o.concurrency):f(o.project,o.concurrency);
        case 'mergeMapTo':return has(o,'resultSelector')?f(o.inner,o.resultSelector,o.concurrency):f(o.inner,o.concurrency);
        case 'switchMap':case 'concatMap':case 'exhaustMap':return f(o.project,...opt('resultSelector'));
        case 'switchMapTo':case 'concatMapTo':return f(o.inner,...opt('resultSelector'));
        case 'mergeScan':return f(o.project,o.seed,o.concurrency);
        case 'switchScan':return f(o.project,o.seed);
        case 'expand':return f(o.project,o.concurrency,o.scheduler);
        case 'buffer':case 'window':return f(o.notifier);
        case 'bufferCount':case 'windowCount':return f(o.size,o.startEvery);
        case 'bufferTime':case 'windowTime':return full?f(o.span,o.creationInterval,o.maxSize,o.scheduler):f(o.span);
        case 'bufferToggle':case 'windowToggle':return f(o.openings,o.closing);
        case 'bufferWhen':case 'windowWhen':return f(o.closing);
        case 'groupBy':return f(o.key,{element:o.element,duration:o.duration,connector:o.connector});
        case 'audit':case 'debounce':return f(o.duration);
        case 'auditTime':case 'debounceTime':return f(o.duration,o.scheduler);
        case 'throttle':return f(o.duration,o.config);
        case 'throttleTime':return f(o.duration,o.scheduler,o.config);
        case 'delay':return f(o.due,o.scheduler);
        case 'delayWhen':return f(o.duration,o.subscriptionDelay);
        case 'sample':return f(o.notifier);
        case 'sampleTime':return f(o.period,o.scheduler);
        case 'retry':case 'repeat':return f({...o});
        case 'retryWhen':case 'repeatWhen':return f(o.notifier);
        case 'catchError':return f(o.selector);
        case 'timeout':return f({...o});
        case 'timeoutWith':return f(c.deadline==='first'?o.first:o.each,o.with,o.scheduler);
        case 'connect':return f(o.selector,o.connector===undefined?undefined:{connector:o.connector});
        case 'multicast':return f(o.connector,...opt('selector'));
        case 'publish':return f(...opt('selector'));
        case 'publishBehavior':return f(o.initial);
        case 'publishLast':return f();
        case 'publishReplay':return c.mode==='legacyScoped'?f(o.bufferSize,o.windowTime,o.selector,o.clock):f(o.bufferSize,o.windowTime,o.clock);
        case 'share':return f({...o});
        case 'shareReplay':return f({...o,scheduler:o.clock,refCount:o.refCount??false});
        case 'tap':return f(o.hooks);
        case 'finalize':return f(o.effect);
        case 'subscribeOn':case 'observeOn':return f(o.scheduler,o.delay);
        case 'timestamp':return f(o.clock);
        case 'timeInterval':return f(o.scheduler);
        case 'ignoreElements':case 'isEmpty':case 'pairwise':case 'concatAll':case 'switchAll':case 'exhaust':case 'exhaustAll':case 'toArray':case 'refCount':case 'materialize':case 'dematerialize':return f();
        default:throw Error('Missing independent oracle: '+name);
      }
    };
    const apply=useCompiler?compilePolicy(b.family,c,o).apply:reference();
    const output=apply(source);
    let innerId=0;
    const attach=(result,label)=>{
      const sub=result.subscribe({
        next:v=>{
          if(rx.isObservable(v)){
            const id=label+'/inner-'+innerId++;
            record('next-inner',label,id,v.key);
            attach(v,id);
          }else record('next',label,v);
        },
        error:e=>record('error',label,e),
        complete:()=>record('complete',label)
      });
      root.add(sub);
      return sub;
    };
    if(Array.isArray(output)){
      attach(output[0],'branch-0');attach(output[1],'branch-1');
    }else if(b.family==='distribution'&&c.mode==='manual'){
      attach(output,'consumer-0');
      scheduler.schedule(()=>root.add(output.connect()),1);
      scheduler.schedule(()=>attach(output,'consumer-1'),4);
    }else if(b.family==='distribution'&&['automatic','refCount'].includes(c.mode)){
      const first=attach(output,'consumer-0');
      scheduler.schedule(()=>attach(output,'consumer-1'),4);
      scheduler.schedule(()=>first.unsubscribe(),7);
      if(scenario!=='cancel')scheduler.schedule(()=>attach(output,'consumer-2'),16);
    }else attach(output,'destination');
    scheduler.schedule(()=>root.unsubscribe(),end);
  });
  return trace;
}

const tests=data.profiles;
test('M06 profile inventory: every export name and grammar variant accounted for',()=>{
  assert.equal(tests.length,114);
  assert.equal(new Set(tests.map(p=>p.name)).size,114);
  assert.equal(tests.reduce((sum,p)=>sum+p.variants.length,0),120);
  assert.equal(new Set(tests.flatMap(p=>p.variants.map(v=>v.caseId))).size,111);
  for(const p of tests)assert.equal(typeof nativeOperator(p),'function',p.name);
});
for(const p of tests)test('M06 '+p.name,()=>{
  for(const v of p.variants)for(const scenario of scenarios)for(const full of [false,true]){
    const b=cases.get(v.caseId);
    const expected=runFixture(p,b,scenario,full,false);
    const actual=runFixture(p,b,scenario,full,true);
    assert.deepEqual(actual,expected,p.name+' / '+v.caseId+' / '+scenario+' / '+(full?'configured':'required'));
  }
});
