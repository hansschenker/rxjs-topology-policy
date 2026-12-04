import fs from 'node:fs';
import assert from 'node:assert/strict';
import { validateRecipe } from './grammar-validator.mjs';
const read = p => JSON.parse(fs.readFileSync(new URL(p, import.meta.url), 'utf8'));
const { grammar:g, profiles, fixtures } = read('./grammar.json');
const a = read('./atlas.json'), n = read('./normalization.json');
const sort = xs => [...xs].sort(), unique = xs => [...new Set(xs)];
const cases = Object.values(g.families).flat(), byId = new Map(cases.map(c => [c.id,c]));
const norm = new Map(n.rules.map(r => [r.original,r.terms]));
const byName = new Map(profiles.map(p => [p.name,p]));
assert.equal(byId.size,cases.length);
assert.equal(byName.size,profiles.length);
assert.deepEqual(sort([...byName.keys()]),sort(a.operators.map(r=>r.name)));
for (const [f,bs] of Object.entries(g.families)) {
  for (const b of bs) {
    assert.ok(g.contracts[b.contract]);
    assert.ok(b.topologies.every(t=>Object.values(g.topologies).includes(t)));
    assert.ok(Object.values({...b.required,...b.optional}).every(k=>Object.hasOwn(g.operandKinds,k)));
    assert.ok(Object.keys(b.required).every(k=>!Object.hasOwn(b.optional,k)));
    assert.ok(b.policyKeys.every(k=>norm.has(k)));
    assert.deepEqual(b.normalizedTerms,sort(unique(b.policyKeys.flatMap(k=>norm.get(k)))));
    const r={family:f,choices:b.choices,topologies:b.topologies,signature:b.signature,owner:g.contracts[b.contract].owner,operands:Object.fromEntries(Object.entries(b.required).map(([name,kind])=>[name,{kind,ref:name}]))};
    const result=validateRecipe(g,r);
    assert.ok(result.ok, b.id+': '+result.errors.join('; '));
    assert.equal(result.caseId,b.id);
  }
}
const seen=new Set();
for (const r of a.operators) {
  const p=byName.get(r.name), q=n.profiles.find(x=>x.name===r.name);
  assert.deepEqual(p.imports,r.imports);
  assert.deepEqual(p.topologies,r.topologies);
  assert.deepEqual(p.originalPolicies,r.policies);
  assert.deepEqual(p.normalizedTerms,q.normalizedTerms);
  assert.equal(p.behavior,r.behavior);
  assert.ok(p.variants.length);
  for (const v of p.variants) {
    const b=byId.get(v.caseId);assert.ok(b);
    const result=validateRecipe(g,v.recipe);
    assert.ok(result.ok,r.name+': '+result.errors.join('; '));
    assert.equal(result.caseId,v.caseId);
    assert.deepEqual(b.topologies,r.topologies);
    assert.deepEqual(sort(b.policyKeys),sort(r.policies));
    assert.deepEqual(b.normalizedTerms,q.normalizedTerms);
    seen.add(b.id);
  }
}
assert.deepEqual(sort([...seen]),sort(cases.filter(b=>b.scope==='pipeable-grammar').map(b=>b.id)));
for (const f of fixtures) assert.equal(validateRecipe(g,f.recipe).ok,f.valid,f.name);
assert.equal(g.counts.topologies,Object.keys(g.topologies).length);
assert.equal(g.counts.normalizedTerms,Object.values(n.groups).reduce((s,o)=>s+Object.keys(o).length,0));
assert.equal(g.counts.families,Object.keys(g.families).length);
assert.equal(g.counts.cases,cases.length);
assert.equal(g.counts.pipeableCases,seen.size);
assert.equal(g.counts.boundaryCases,cases.length-seen.size);
assert.equal(g.counts.profiles,profiles.length);
assert.equal(g.counts.profileVariants,profiles.reduce((s,p)=>s+p.variants.length,0));
assert.equal(g.counts.positive,fixtures.filter(f=>f.valid).length);
assert.equal(g.counts.negative,fixtures.filter(f=>!f.valid).length);
console.log('PASS M03: '+profiles.length+' profiles, '+cases.length+' cases, '+fixtures.length+' fixtures.');
