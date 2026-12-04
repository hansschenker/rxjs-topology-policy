// M03 structural validator. Operand references are symbolic, not evaluated.
export function validateRecipe(grammar,recipe){
 const errors=[];
 const obj=x=>x!==null&&typeof x==="object"&&!Array.isArray(x);
 const own=(o,k)=>Object.hasOwn(o,k);
 const same=(a,b)=>Array.isArray(a)&&Array.isArray(b)&&a.length===b.length&&a.every((x,i)=>x===b[i]);
 if(!obj(recipe))return{ok:false,errors:["Recipe must be an object"]};
 for(const k of Object.keys(recipe))if(!["family","choices","topologies","signature","owner","operands"].includes(k))errors.push("Unknown recipe field "+k);
 if(typeof recipe.family!=="string"||!own(grammar.families,recipe.family))return{ok:false,errors:[...errors,"Unknown family"]};
 if(!obj(recipe.choices))return{ok:false,errors:[...errors,"Missing choices"]};
 const matches=grammar.families[recipe.family].filter(b=>Object.keys(recipe.choices).length===Object.keys(b.choices).length&&Object.entries(b.choices).every(([k,v])=>own(recipe.choices,k)&&recipe.choices[k]===v));
 if(matches.length!==1)return{ok:false,errors:[...errors,matches.length?"Ambiguous choices":"Illegal or unspecified choice combination"]};
 const b=matches[0];
 if(!same(recipe.topologies,b.topologies))errors.push("Topology mismatch");
 if(recipe.signature!==b.signature)errors.push("Port signature mismatch");
 if(recipe.owner!==grammar.contracts[b.contract].owner)errors.push("Connection owner mismatch");
 if(!obj(recipe.operands))errors.push("Operands must be an object");
 else{
   const permitted={...b.required,...b.optional};
   for(const k of Object.keys(b.required))if(!own(recipe.operands,k))errors.push("Missing operand "+k);
   for(const [k,v] of Object.entries(recipe.operands)){
     if(!own(permitted,k)){errors.push("Unexpected operand "+k);continue}
     if(!obj(v)||v.kind!==permitted[k]||typeof v.ref!=="string"||!v.ref.trim()||Object.keys(v).some(k=>!["kind","ref"].includes(k)))errors.push("Invalid operand "+k+"; expected "+permitted[k]);
   }
 }
 return{ok:errors.length===0,errors,caseId:b.id};
}
