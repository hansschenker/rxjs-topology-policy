// Class-free policy compiler. All subscription machinery belongs to the injected backend.
export function createCompiler(rx, ops, grammar, validateRecipe) {
  const own=(o,k)=>Object.hasOwn(o,k);
  const record=v=>v!==null&&typeof v==="object"&&!Array.isArray(v);
  const fail=message=>{throw new TypeError("Policy compiler: "+message)};
  const cases=Object.entries(grammar.families).flatMap(([family,bs])=>bs.map(b=>({...b,family})));
  const match=(family,choices)=>{
    if(!record(choices))fail("choices must be an object");
    const found=cases.filter(b=>b.family===family&&Object.keys(choices).length===Object.keys(b.choices).length&&Object.entries(b.choices).every(([k,v])=>own(choices,k)&&choices[k]===v));
    if(found.length!==1)fail("illegal or unspecified choices for "+family);
    return found[0];
  };
  const fn=v=>typeof v==="function", numeric=v=>typeof v==="number";
  const clock=v=>v!=null&&fn(v.now);
  const scheduler=v=>clock(v)&&fn(v.schedule);
  const subject=v=>v!=null&&["subscribe","next","error","complete"].every(k=>fn(v[k]));
  const input=v=>v!=null&&(typeof v==="string"||(typeof v!=="function"&&typeof v.length==="number")||fn(v.then)||fn(v[Symbol.iterator])||fn(v[Symbol.asyncIterator])||fn(v.getReader)||(rx.observable!=null&&fn(v[rx.observable]))||(fn(rx.isObservable)&&rx.isObservable(v)));
  const functionKinds=new Set(["projection","predicate","reducer","comparator","keySelector","innerProject","stateProject","durationSelector","closingSelector","toggleSelector","groupDuration","groupConnector","connectorFactory","shareSelector","notifierFactory","recoverSelector","timeoutSelector","errorFactory","resultSelector","combineProject","effect","factory","sourceCondition"]);
  const valueIs=(kind,v)=>{
    if(["constant","seed","timeoutMeta","eventError"].includes(kind))return true;
    if(functionKinds.has(kind))return fn(v);
    switch(kind){
      case "count":case "duration":return numeric(v);
      case "due":return numeric(v)||v instanceof Date;
      case "scheduler":return scheduler(v);
      case "clock":return clock(v);
      case "signal":case "input":return input(v);
      case "inputs":return Array.isArray(v)&&v.every(input);
      case "values":return Array.isArray(v);
      case "path":return Array.isArray(v)&&v.length>0&&v.every(k=>["string","number","symbol"].includes(typeof k));
      case "propertyKey":return ["string","number","symbol"].includes(typeof v);
      case "flag":return typeof v==="boolean";
      case "connector":return fn(v)||subject(v);
      case "resetRule":return typeof v==="boolean"||fn(v);
      case "retryDelay":case "repeatDelay":return numeric(v)||fn(v);
      case "hooks":return fn(v)||(record(v)&&["next","error","complete","subscribe","unsubscribe","finalize"].every(k=>v[k]==null||fn(v[k])));
      case "consumer":return fn(v)||(record(v)&&["next","error","complete"].every(k=>v[k]==null||fn(v[k])));
      case "throttleConfig":return record(v)&&["leading","trailing"].every(k=>v[k]===undefined||typeof v[k]==="boolean");
      case "promiseOptions":return record(v)&&own(v,"defaultValue");
      case "sequence":return input(v)||(record(v)&&(numeric(v.start)&&numeric(v.count)||own(v,"initialState")&&fn(v.condition)&&fn(v.iterate)&&(v.resultSelector===undefined||fn(v.resultSelector))));
      case "eventSource":return record(v)&&(fn(v.addHandler)&&(v.removeHandler===undefined||fn(v.removeHandler))||v.target!=null&&typeof v.eventName==="string")&&(v.resultSelector===undefined||fn(v.resultSelector));
      case "callbackSpec":return record(v)&&fn(v.callback)&&Array.isArray(v.args)&&(v.nodeStyle===undefined||typeof v.nodeStyle==="boolean")&&(v.resultSelector===undefined||fn(v.resultSelector));
      case "resourceSpec":return record(v)&&fn(v.resourceFactory)&&fn(v.observableFactory);
      case "keyedOptions":return record(v);
      default:return false;
    }
  };
  const describePolicy=(family,choices,operands={})=>{
    const b=match(family,choices);
    if(!record(operands))fail("operands must be an object");
    const permitted={...b.required,...b.optional};
    const symbolic=Object.fromEntries(Object.keys(operands).map(k=>{
      if(!own(permitted,k))fail("unexpected operand "+k);
      return [k,{kind:permitted[k],ref:k}];
    }));
    const recipe={family,choices:{...choices},topologies:[...b.topologies],signature:b.signature,owner:grammar.contracts[b.contract].owner,operands:symbolic};
    const verdict=validateRecipe(grammar,recipe);
    if(!verdict.ok)fail(verdict.errors.join("; "));
    return recipe;
  };
  const compileRecipe=(recipe,bindings={})=>{
    const verdict=validateRecipe(grammar,recipe);
    if(!verdict.ok)fail(verdict.errors.join("; "));
    if(!(bindings instanceof Map)&&!record(bindings))fail("bindings must be a record or Map");
    const b=cases.find(c=>c.id===verdict.caseId);
    const values=Object.fromEntries(Object.entries(recipe.operands).map(([name,operand])=>{
      const exists=bindings instanceof Map?bindings.has(operand.ref):own(bindings,operand.ref);
      if(!exists)fail("missing binding "+operand.ref);
      const value=bindings instanceof Map?bindings.get(operand.ref):bindings[operand.ref];
      // Optional undefined follows the native default, except presence-sensitive values
      // (seed and defaultValue) are passed explicitly to the adapter.
      if(!(value===undefined&&own(b.optional,name))&&!valueIs(operand.kind,value))fail("invalid binding "+operand.ref+"; expected "+operand.kind);
      return [name,value];
    }));
    return dispatch(b,values);
  };
  const compilePolicy=(family,choices,operands={})=>compileRecipe(describePolicy(family,choices,operands),operands);
  const operator=(family,choices,operands={})=>{
    const compiled=compilePolicy(family,choices,operands);
    if(compiled.kind!=="operator")fail("expected operator; received "+compiled.kind);
    return compiled.apply;
  };
  const dispatch=(b,o)=>{
    const c=b.choices, has=k=>own(o,k), optional=(k)=>o[k]===undefined?[]:[o[k]];
    const op=(apply,kind="operator")=>({kind,caseId:b.id,apply});
    const producer=source=>({kind:"producer",caseId:b.id,source});
    const call=(name,...args)=>op(ops[name](...args));
    switch(b.family){
      case "project":
        if(c.form==="function")return call("map",o.project,o.thisArg);
        if(c.form==="constant")return call("mapTo",o.value);
        return call("pluck",...o.path);
      case "select":return call("filter",o.predicate,o.thisArg);
      case "gate":{
        const suffix={head:"",tail:"Last",signal:"Until",predicate:"While"}[c.position];
        const arg=c.position==="head"||c.position==="tail"?o.count:c.position==="signal"?o.notifier:o.predicate;
        return c.direction==="take"&&c.position==="predicate"?call("takeWhile",arg,o.inclusive):call(c.direction+suffix,arg);
      }
      case "query":{
        switch(c.mode){
          case "firstMatch":return call(c.result==="index"?"findIndex":"find",o.predicate,o.thisArg);
          case "first":case "last":return has("defaultValue")?call(c.mode,o.predicate,o.defaultValue):call(c.mode,o.predicate);
          case "position":return has("defaultValue")?call("elementAt",o.index,o.defaultValue):call("elementAt",o.index);
          case "unique":return call("single",o.predicate);
          case "allMatch":return call("every",o.predicate,o.thisArg);
          case "empty":return c.result==="boolean"?call("isEmpty"):c.result==="default"?call("defaultIfEmpty",o.defaultValue):call("throwIfEmpty",o.errorFactory);
          case "suppress":return call("ignoreElements");
        }
        break;
      }
      case "fold":{
        if(c.reduction==="custom"){const name=c.mode==="running"?"scan":"reduce";return has("seed")?call(name,o.reducer,o.seed):call(name,o.reducer)}
        if(c.reduction==="pair")return call("pairwise");
        if(c.reduction==="count")return call("count",o.predicate);
        return call(c.reduction==="minimum"?"min":"max",o.comparator);
      }
      case "history":
        if(c.retention==="all")return call("distinct",o.keySelector,o.flushes);
        return c.key==="property"?call("distinctUntilKeyChanged",o.key,o.comparator):call("distinctUntilChanged",o.comparator,o.keySelector);
      case "supplement":
        // Keep configured values as a single sequence, including scheduler-shaped values.
        return op(source=>c.position==="before"?rx.concat(rx.from(o.values),source,...optional("scheduler")):rx.concat(source,rx.from(o.values)));
      case "coordinate":{
        if(c.inputs==="collected")return call(c.mode==="latest"?"combineLatestAll":"zipAll",o.project);
        if(c.mode==="compareSequence")return call("sequenceEqual",o.other,o.comparator);
        if(c.mode==="merge")return call("merge",...o.inputs,...optional("concurrency"),...optional("scheduler"));
        if(c.mode==="concat")return call("concat",...o.inputs,...optional("scheduler"));
        if(c.mode==="latest")return call("combineLatest",o.inputs,...optional("project"));
        if(c.mode==="primaryLatest")return call("withLatestFrom",...o.inputs,...optional("project"));
        if(c.mode==="zip")return call("zip",...o.inputs,...optional("project"));
        return call("raceWith",...o.inputs);
      }
      case "flatten":{
        if(c.input==="description")return c.admission==="merge"?call("mergeAll",o.concurrency):call(c.admission+"All");
        if(c.input==="state")return c.admission==="merge"?call("mergeScan",o.project,o.seed,o.concurrency):call("switchScan",o.project,o.seed);
        const project=c.input==="constant"?()=>o.inner:o.project;
        if(c.admission==="merge")return o.resultSelector===undefined?call("mergeMap",project,o.concurrency):call("mergeMap",project,o.resultSelector,o.concurrency);
        return call(c.admission+"Map",project,...optional("resultSelector"));
      }
      case "feedback":return call("expand",o.project,o.concurrency,o.scheduler);
      case "group":{
        if(c.boundary==="key")return call("groupBy",o.key,{element:o.element,duration:o.duration,connector:o.connector});
        if(c.boundary==="completion")return call("toArray");
        const name=c.output+{signal:"",count:"Count",time:"Time",toggle:"Toggle",when:"When"}[c.boundary];
        switch(c.boundary){
          case "signal":return call(name,o.notifier);
          case "count":return call(name,o.size,o.startEvery);
          case "time":return call(name,o.span,o.creationInterval??null,o.maxSize??Infinity,o.scheduler??rx.asyncScheduler);
          case "toggle":return call(name,o.openings,o.closing);
          case "when":return call(name,o.closing);
        }
        break;
      }
      case "timing":{
        const name=c.mode+(c.control==="time"&&!["delay"].includes(c.mode)?"Time":c.mode==="delay"&&c.control==="selector"?"When":"");
        if(c.mode==="delay")return c.control==="time"?call(name,o.due,o.scheduler):call(name,o.duration,o.subscriptionDelay);
        if(c.mode==="sample")return c.control==="time"?call(name,o.period,o.scheduler):call(name,o.notifier);
        if(c.mode==="throttle")return c.control==="time"?call(name,o.duration,o.scheduler,o.config):call(name,o.duration,o.config);
        return c.control==="time"?call(name,o.duration,o.scheduler):call(name,o.duration);
      }
      case "reconnect":{
        const name=c.trigger==="error"?"retry":"repeat";
        if(c.control==="notifier")return call(name+"When",o.notifier);
        return call(name,{...o});
      }
      case "recovery":
        return c.action==="replace"?call("catchError",o.selector):op(source=>rx.onErrorResumeNext([source,...o.inputs]));
      case "deadline":{
        const config={};
        if(has("first"))config.first=o.first;
        if(has("each"))config.each=o.each;
        if(has("scheduler"))config.scheduler=o.scheduler;
        if(has("meta"))config.meta=o.meta;
        if(has("with")&&o.with!==undefined)config.with=c.fallback==="required"?()=>o.with:o.with;
        return call("timeout",config);
      }
      case "distribution":{
        if(c.mode==="refCount")return call("refCount");
        if(c.mode==="scoped")return call("connect",o.selector,o.connector===undefined?undefined:{connector:o.connector});
        if(c.mode==="automatic")return c.connector==="replay"?call("shareReplay",{bufferSize:o.bufferSize,windowTime:o.windowTime,scheduler:o.clock,refCount:o.refCount??false}):call("share",{...o});
        const scoped=c.mode==="legacyScoped", kind=scoped?"operator":"connectable";
        if(c.connector==="custom")return op(ops.multicast(o.connector,...(scoped?[o.selector]:[])),kind);
        if(c.connector==="subject")return op(ops.publish(...(scoped?[o.selector]:[])),kind);
        if(c.connector==="current")return op(ops.publishBehavior(o.initial),kind);
        if(c.connector==="last")return op(ops.publishLast(),kind);
        return op(scoped?ops.publishReplay(o.bufferSize,o.windowTime,o.selector,o.clock):ops.publishReplay(o.bufferSize,o.windowTime,o.clock),kind);
      }
      case "routing":return op(ops.partition(o.predicate,o.thisArg),"routing");
      case "observe":return c.event==="finalize"?call("finalize",o.effect):call("tap",o.hooks);
      case "protocol":return call(c.direction==="encode"?"materialize":"dematerialize");
      case "schedule":return call(c.target==="connection"?"subscribeOn":"observeOn",o.scheduler,o.delay);
      case "clock":return c.measurement==="absolute"?call("timestamp",o.clock):call("timeInterval",o.scheduler);
      case "production":{
        switch(c.mode){
          case "values":return producer(rx.from(o.values));
          case "adapt":return producer(rx.from(o.input,o.scheduler));
          case "sequence":{
            const s=o.sequence;
            if(record(s)&&numeric(s.start)&&numeric(s.count))return producer(rx.range(s.start,s.count,o.scheduler));
            if(record(s)&&own(s,"initialState")&&fn(s.iterate))return producer(rx.generate({...s,scheduler:o.scheduler}));
            return producer(rx.from(s,o.scheduler));
          }
          case "event":{
            const e=o.event;
            return producer(fn(e.addHandler)?rx.fromEventPattern(e.addHandler,e.removeHandler,e.resultSelector):rx.fromEvent(e.target,e.eventName,e.options,e.resultSelector));
          }
          case "timer":return producer(o.period===undefined?rx.timer(o.due,o.scheduler):rx.timer(o.due,o.period,o.scheduler));
          case "factory":return producer(rx.defer(o.factory));
          case "conditional":return producer(rx.iif(o.condition,o.whenTrue,o.whenFalse));
          case "resource":return producer(rx.using(o.resource.resourceFactory,o.resource.observableFactory));
          case "callback":{
            const s=o.callback;
            const bind=s.nodeStyle?rx.bindNodeCallback:rx.bindCallback;
            const adapted=bind(s.callback,...(s.resultSelector===undefined?[]:[s.resultSelector]),...optional("scheduler"));
            return producer(adapted.apply(s.thisArg,s.args));
          }
          case "empty":return producer(rx.EMPTY);
          case "never":return producer(rx.NEVER);
          case "error":return producer(rx.throwError(fn(o.error)?o.error:()=>o.error));
        }
        break;
      }
      case "consumption":{
        if(c.mode==="subscribe")return op(source=>source.subscribe(o.consumer),"consumer");
        if(c.mode==="forEach"){
          if(!fn(o.consumer))fail("forEach requires a function");
          return op(source=>source.forEach(o.consumer),"consumer");
        }
        const convert=c.mode==="firstValue"?rx.firstValueFrom:rx.lastValueFrom;
        return op(source=>convert(source,o.options),"consumer");
      }
    }
    fail("no adapter for "+b.id);
  };
  return {describePolicy,compileRecipe,compilePolicy,operator};
}
