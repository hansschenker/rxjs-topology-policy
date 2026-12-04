import fs from 'node:fs';
import assert from 'node:assert/strict';
const read = file => JSON.parse(fs.readFileSync(new URL(file, import.meta.url), 'utf8'));
const a = read('./atlas.json'), n = read('./normalization.json');
const unique = xs => [...new Set(xs)];
const sort = xs => [...xs].sort();
const old = unique(a.operators.flatMap(r => r.policies));
const vocabulary = Object.entries(n.groups).flatMap(([g, o]) => Object.keys(o).map(k => g + '.' + k));
const mapped = n.rules.map(r => r.original);
assert.equal(mapped.length, unique(mapped).length, 'duplicate old policy');
assert.deepEqual(sort(mapped), sort(old), 'incomplete M01 mapping');
for (const r of n.rules) {
  assert.ok(r.recipe && r.terms.length, r.original + ': empty recipe');
  assert.equal(r.terms.length, unique(r.terms).length, r.original + ': duplicate term');
  assert.ok(r.terms.every(t => vocabulary.includes(t)), r.original + ': unknown term');
}
assert.deepEqual(sort(unique(n.rules.flatMap(r => r.terms))), sort(vocabulary), 'unused/unknown term');
const names = n.profiles.map(r => r.name);
assert.equal(names.length, unique(names).length, 'duplicate operator');
assert.deepEqual(sort(names), sort(a.operators.map(r => r.name)), 'profile coverage');
const byName = new Map(a.operators.map(r => [r.name, r]));
const byPolicy = new Map(n.rules.map(r => [r.original, r]));
for (const p of n.profiles) {
  const r = byName.get(p.name);
  assert.deepEqual(p.topologies, r.topologies);
  assert.deepEqual(p.originalPolicies, r.policies);
  assert.deepEqual(p.recipeRefs, r.policies);
  assert.deepEqual(p.imports, r.imports);
  assert.equal(p.discriminatingDetail, r.behavior);
  assert.deepEqual(sort(p.normalizedTerms), sort(unique(r.policies.flatMap(k => byPolicy.get(k).terms))));
}
const buckets = new Map();
for (const r of a.operators) {
  const key = JSON.stringify([r.topologies, sort(r.policies)]);
  const group = buckets.get(key) ?? [];
  group.push(r.name); buckets.set(key, group);
}
const collisions = [...buckets.values()].filter(g => g.length > 1);
assert.deepEqual(n.collisionGroups, collisions);
assert.equal(n.counts.originalSignatureCollisionGroups, collisions.length);
assert.equal(n.counts.operators, names.length);
assert.equal(n.counts.topologies, Object.keys(a.topologies).length);
assert.equal(n.counts.originalQualifiedPolicies, old.length);
assert.equal(n.counts.normalizedGroups, Object.keys(n.groups).length);
assert.equal(n.counts.normalizedTerms, vocabulary.length);
assert.equal(n.counts.originalTopologyAndPolicyCount, n.counts.topologies + old.length);
assert.equal(n.counts.normalizedTopologyAndTermCount, n.counts.topologies + vocabulary.length);
console.log('PASS M02: ' + old.length + ' policy mappings, ' + vocabulary.length + ' normalized terms, ' + names.length + ' profiles.');
