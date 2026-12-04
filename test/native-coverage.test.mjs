import test from 'node:test';
import assert from 'node:assert/strict';
import { of, NEVER, Subject, queueScheduler, isObservable } from 'rxjs';
import atlas from '../grammar.json' with { type: 'json' };
import { compilePolicy, compileRecipe } from '../src/index.mjs';

test('every M03 case constructs against the pinned native RxJS backend without connecting', () => {
  let executed=0;
  const project=value=>{executed++;return value};
  const inner=()=>{executed++;return of(1)};
  const observer={next:()=>{executed++}};
  const selector=shared=>shared;
  const values={
    projection:project,constant:undefined,path:['x'],predicate:()=>true,
    reducer:(s,v)=>s+v,seed:0,comparator:(a,b)=>a===b,keySelector:()=>0,propertyKey:'x',
    count:2,duration:5,due:5,scheduler:queueScheduler,clock:queueScheduler,
    signal:NEVER,inputs:[of(1)],input:of(1),innerProject:inner,stateProject:inner,
    durationSelector:()=>NEVER,closingSelector:()=>NEVER,toggleSelector:()=>NEVER,
    groupDuration:()=>NEVER,groupConnector:()=>new Subject(),connector:()=>new Subject(),
    connectorFactory:()=>new Subject(),shareSelector:selector,resetRule:true,
    retryDelay:1,repeatDelay:1,notifierFactory:()=>NEVER,recoverSelector:inner,
    timeoutSelector:inner,errorFactory:()=>Error('fixture'),values:[1,2],resultSelector:(_,v)=>v,
    combineProject:(...xs)=>xs,hooks:observer,effect:()=>{executed++},flag:true,
    eventSource:{addHandler:()=>{executed++}},factory:inner,sequence:[1,2],
    callbackSpec:{callback:done=>{executed++;done(1)},args:[]},
    resourceSpec:{resourceFactory:()=>{executed++;return null},observableFactory:inner},
    consumer:()=>{executed++},promiseOptions:{defaultValue:undefined},
    throttleConfig:{leading:true,trailing:false},keyedOptions:{},timeoutMeta:undefined,
    sourceCondition:()=>{executed++;return true},eventError:'fixture'
  };
  let count=0;
  for(const [family,cases] of Object.entries(atlas.grammar.families)) {
    for(const c of cases) {
      const required=Object.fromEntries(Object.entries(c.required).map(([name,kind])=>[name,values[kind]]));
      const optional=Object.fromEntries(Object.entries(c.optional).map(([name,kind])=>[name,values[kind]]));
      for(const operands of [required,{...required,...optional}]){
        const compiled=compilePolicy(family,c.choices,operands);
        assert.equal(compiled.caseId,c.id,c.id);
        if(compiled.kind==='producer')assert.ok(isObservable(compiled.source),c.id);
        else assert.equal(typeof compiled.apply,'function',c.id);
      }
      count++;
    }
  }
  assert.equal(count,127);
  for(const profile of atlas.profiles)for(const variant of profile.variants){
    const bindings=Object.fromEntries(Object.values(variant.recipe.operands).map(o=>[o.ref,values[o.kind]]));
    assert.equal(compileRecipe(variant.recipe,bindings).caseId,variant.caseId,profile.name);
  }
  assert.equal(executed,0,'compilation must not invoke project/factory/effect/consumer callbacks');
});
