// A shopping-cart workflow: actions -> state -> shared state -> effects -> consumption.
import { Subject, of, merge, distinctUntilChanged } from 'rxjs';
import { operator, effect, takeWith } from '../src/index.mjs';
const actions$=new Subject(), stop$=new Subject();
const initial={items:[],revision:0};
const update=(model,action)=>action.type==='add'?{items:[...model.items,action.product],revision:model.revision+1}:model;
const model$=actions$.pipe(
  operator('fold',{mode:'running',reduction:'custom'},{reducer:update,seed:initial}),
  operator('supplement',{position:'before'},{values:[initial]}),
  operator('distribution',{mode:'automatic',connector:'replay'},{bufferSize:1,refCount:true})
);
const inventory$=model$.pipe(
  operator('project',{form:'function'},{project:model=>model.items.map(item=>item.id).join(',')}),
  distinctUntilChanged(),
  effect(ids=>of({query:ids,available:true}),'switch'),
  operator('project',{form:'function'},{project:result=>({kind:'inventory',result})})
);
const view$=model$.pipe(operator('project',{form:'function'},{project:model=>({kind:'view',model})}));
const connection=merge(view$,inventory$).pipe(takeWith({kind:'signal',notifier:stop$})).subscribe(event=>console.log(event));
actions$.next({type:'add',product:{id:'A',name:'Apples'}});
actions$.next({type:'add',product:{id:'B',name:'Bread'}});
stop$.next();
connection.unsubscribe();
