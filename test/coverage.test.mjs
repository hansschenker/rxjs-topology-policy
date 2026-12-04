import test from 'node:test';
import assert from 'node:assert/strict';
import atlas from '../grammar.json' with { type: 'json' };
import { validateRecipe } from '../grammar-validator.mjs';
import { createCompiler } from '../src/compiler.mjs';

function verifyDispatch(createCompiler, grammar, validateRecipe){
 const calls=[];
 const noSubscribe=()=>{throw Error("compiler must not subscribe")};
 const marker={subscribe:noSubscribe,pipe:noSubscribe};
 const scheduler={now:()=>0,schedule:noSubscribe};
 const fakeRx=new Proxy({EMPTY:marker,NEVER:marker,observable:Symbol("observable"),asyncScheduler:scheduler,isObservable:()=>false},{get(t,k){if(k in t)return t[k];return (...args)=>{calls.push(["rx",k,args]);if(k==="bindCallback"||k==="bindNodeCallback")return ()=>marker;return marker}}});
 const fakeOps=new Proxy({}, {get(_,k){return (...args)=>{calls.push(["ops",k,args]);return ()=>marker}}});
 const api=createCompiler(fakeRx,fakeOps,grammar,validateRecipe);
 const f=()=>[], values={
  projection:f,constant:undefined,path:["x"],predicate:()=>true,reducer:(s)=>s,seed:undefined,comparator:()=>true,keySelector:()=>0,propertyKey:"x",count:2,duration:5,due:5,scheduler,clock:scheduler,signal:[],inputs:[[]],input:[],innerProject:f,stateProject:f,durationSelector:f,closingSelector:f,toggleSelector:f,groupDuration:f,groupConnector:f,connector:f,connectorFactory:f,shareSelector:f,resetRule:true,retryDelay:1,repeatDelay:1,notifierFactory:f,recoverSelector:f,timeoutSelector:f,errorFactory:()=>Error("x"),values:[1,2],resultSelector:f,combineProject:f,hooks:{next:f},effect:f,flag:true,eventSource:{addHandler:f},factory:f,sequence:[1,2],callbackSpec:{callback:f,args:[]},resourceSpec:{resourceFactory:f,observableFactory:f},consumer:f,promiseOptions:{defaultValue:undefined},throttleConfig:{leading:true,trailing:false},keyedOptions:{},timeoutMeta:undefined,sourceCondition:()=>true,eventError:"x"
 };
 const outcomes=[],failures=[];
 for(const [family,bs] of Object.entries(grammar.families))for(const b of bs){
  try{
    const required=Object.fromEntries(Object.entries(b.required).map(([key,kind])=>[key,values[kind]]));
    const expected=family==="production"?"producer":family==="consumption"?"consumer":family==="routing"?"routing":family==="distribution"&&b.choices.mode==="manual"?"connectable":"operator";
    const compiled=api.compilePolicy(family,b.choices,required);
    if(compiled.caseId!==b.id||compiled.kind!==expected||compiled.kind!=="producer"&&typeof compiled.apply!=="function")throw Error("wrong result kind/case");
    // Check optional-operand dispatch as well (using symbolic representative values).
    const optional=Object.fromEntries(Object.entries(b.optional).map(([key,kind])=>[key,values[kind]]));
    const full=api.compilePolicy(family,b.choices,{...required,...optional});
    if(full.caseId!==b.id||full.kind!==expected)throw Error("wrong full result");
    outcomes.push({id:b.id,kind:expected});
  }catch(e){failures.push({id:b.id,error:String(e)})}
 }
 const mustReject=(f)=>{try{f();return false}catch{return true}};
 const rejects=[
  mustReject(()=>api.compilePolicy("flatten",{admission:"switch",input:"project"},{})),
  mustReject(()=>api.compilePolicy("group",{boundary:"count",output:"buffer"},{size:"2"})),
  mustReject(()=>api.compilePolicy("group",{boundary:"key",output:"buffer"},{key:f})),
  mustReject(()=>api.compilePolicy("schedule",{target:"connection"},{scheduler:{now:()=>0}})),
  mustReject(()=>api.operator("routing",{mode:"complement"},{predicate:f})),
  mustReject(()=>api.compileRecipe(api.describePolicy("project",{form:"function"},{project:f}),{})),
  mustReject(()=>api.compilePolicy("flatten",{admission:"exhaust",input:"state"},{project:f,seed:0})),
  mustReject(()=>api.compilePolicy("consumption",{mode:"forEach"},{consumer:{next:f}}))
 ];
 return {outcomes,failures,rejects,calls:calls.length};
}

test('all grammar cases dispatch with required and optional operands; invalid recipes reject',()=>{
  const result=verifyDispatch(createCompiler,atlas.grammar,validateRecipe);
  assert.deepEqual(result.failures,[]);
  assert.equal(result.outcomes.length,127);
  assert.equal(result.outcomes.filter(x=>x.kind==='producer').length,12);
  assert.equal(result.outcomes.filter(x=>x.kind==='consumer').length,4);
  assert.ok(result.rejects.every(Boolean));
  assert.equal(new Set(result.outcomes.map(x=>x.id)).size,127);
});
