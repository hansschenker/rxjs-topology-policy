import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
const read = file => JSON.parse(fs.readFileSync(file,'utf8'));
const generated='docs/content', dist='docs/.vitepress/dist';
const manifest=read(path.join(generated,'manifest.json'));
const atlas=read('atlas.json');
assert.equal(manifest.canonicalPages.length,12);
assert.equal(manifest.operatorPages.length,114);
assert.deepEqual(manifest.operatorPages.map(p=>p.split('/').pop().replace('.md','')).sort(),atlas.operators.map(o=>o.name).sort());
const pages=['index.md','operators/index.md',...manifest.canonicalPages,...manifest.operatorPages];
for(const p of pages){
 const built=path.join(dist,p.replace(/\.md$/,'.html'));
 assert.ok(fs.existsSync(built),'Missing generated route: '+built);
 assert.ok(fs.statSync(built).size>0,'Empty generated route: '+built);
}
for(const p of manifest.operatorPages){
 const html=fs.readFileSync(path.join(dist,p.replace(/\.md$/,'.html')),'utf8');
 for(const section of ['M01 — Typed topology','M02 — Normalized vocabulary','M03 — Grammar cases','M06 — Verification'])
   assert.ok(html.includes(section),p+' missing '+section);
}
const diagrams=fs.readdirSync(path.join(dist,'diagrams')).filter(p=>p.endsWith('.svg'));
assert.equal(diagrams.length,manifest.diagramCount);
assert.ok(diagrams.length>=4);
console.log('PASS docs: '+pages.length+' built HTML routes, '+manifest.operatorPages.length+' operator references, '+diagrams.length+' diagrams.');
