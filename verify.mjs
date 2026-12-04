import fs from 'node:fs';
import assert from 'node:assert/strict';
const a = JSON.parse(fs.readFileSync(new URL('./atlas.json', import.meta.url), 'utf8'));
const unique = xs => [...new Set(xs)];
const sort = xs => [...xs].sort();
const names = a.operators.map(x => x.name);
const expected = unique([...a.inventory.root, ...a.inventory.operators]);
assert.equal(names.length, unique(names).length, 'duplicate operator');
assert.deepEqual(sort(names), sort(expected), 'coverage mismatch');
assert.equal(a.counts.union, expected.length);
assert.equal(a.counts.classified, names.length);
assert.equal(a.counts.root, a.inventory.root.length);
assert.equal(a.counts.subpath, a.inventory.operators.length);
assert.equal(a.counts.topologies, Object.keys(a.topologies).length);
for (const r of a.operators) {
  assert.ok(r.topologies.length && r.policies.length && r.behavior.length, r.name);
  assert.ok(r.topologies.every(t => Object.values(a.topologies).includes(t)), r.name + ': unknown topology');
  assert.deepEqual(sort(r.imports), sort([
    ...(a.inventory.root.includes(r.name) ? ['rxjs'] : []),
    ...(a.inventory.operators.includes(r.name) ? ['rxjs/operators'] : [])
  ]));
  for (const p of r.policies) {
    const [f,k] = p.split('.');
    assert.ok(Object.hasOwn(a.policyFamilies[f] ?? {}, k), r.name + ': unknown policy ' + p);
  }
}
const policies = unique(a.operators.flatMap(r => r.policies));
assert.equal(a.counts.qualifiedPolicies, policies.length);
assert.equal(a.counts.distinctLabels, unique(policies.map(p => p.split('.')[1])).length);
assert.equal(a.counts.families, unique(policies.map(p => p.split('.')[0])).length);
console.log('PASS: ' + names.length + ' pipeable names; ' + policies.length + ' qualified policy choices.');
