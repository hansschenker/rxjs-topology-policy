import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import assert from 'node:assert/strict';

const root = fileURLToPath(new URL('../', import.meta.url));
const output = path.join(root, 'docs/content');
const read = name => fs.readFileSync(path.join(root, name), 'utf8');
const write = (name, content) => {
  const destination = path.join(output, name);
  fs.mkdirSync(path.dirname(destination), { recursive: true });
  fs.writeFileSync(destination, content);
};
const github = 'https://github.com/hansschenker/rxjs-topology-policy/blob/main/';
const pages = {
  'README.md': 'overview.md',
  'ATLAS.md': 'atlas.md',
  'NORMALIZATION.md': 'normalization.md',
  'NORMALIZED-ATLAS.md': 'normalized-atlas.md',
  'GRAMMAR.md': 'grammar.md',
  'GRAMMAR-ATLAS.md': 'grammar-atlas.md',
  'ALGEBRA.md': 'algebra.md',
  'IMPLEMENTATION.md': 'implementation.md',
  'VERIFICATION.md': 'verification.md',
  'ACCEPTANCE.md': 'acceptance.md',
  'DERIVATION.md': 'derivation.md',
  'API-BOUNDARY.md': 'api-boundary.md'
};
const a = JSON.parse(read('atlas.json'));
const n = JSON.parse(read('normalization.json'));
const { grammar:g, profiles } = JSON.parse(read('grammar.json'));
const cases = new Map(Object.values(g.families).flat().map(b => [b.id,b]));
const recipes = new Map(n.rules.map(r => [r.original,r]));
const normalizeProfiles = new Map(n.profiles.map(p => [p.name,p]));
const grammarProfiles = new Map(profiles.map(p => [p.name,p]));
const code = value => '\x60' + String(value).replace(/\x60/g,'') + '\x60';
const cell = text => String(text).replace(/(?<!\\)\|/g, '\\|').replace(/\r?\n/g,' ');
const xml = text => String(text).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
const table = (headers, rows) => [
  '| ' + headers.map(cell).join(' | ') + ' |',
  '| ' + headers.map(()=> '---').join(' | ') + ' |',
  ...rows.map(row => '| ' + row.map(cell).join(' | ') + ' |')
].join('\n');

// Generated content is disposable. Do not place hand-authored pages in this directory.
fs.rmSync(output, { recursive:true, force:true });
fs.mkdirSync(output, { recursive:true });

// The current repository has four simple, top-to-bottom Mermaid flowcharts.
// Render that small subset to static accessible SVGs (no client-side diagram dependency).
// Unsupported future diagrams keep their original source visible as text, rather than being misrendered.
let diagramCount = 0;
function renderFlowchart(source, slug) {
  const lines=source.trim().split(/\r?\n/).map(l=>l.trim()).filter(Boolean);
  if(lines.shift()!=='flowchart TD') return null;
  const labels=new Map(), edges=[];
  for(const line of lines){
    const m=line.match(/^(\w+)(?:\["([^"]+)"\])?\s*-->\s*(\w+)(?:\["([^"]+)"\])?$/);
    if(!m)return null;
    for(const [id,label] of [[m[1],m[2]],[m[3],m[4]]]){
      if(label&&labels.has(id)&&labels.get(id)!==undefined&&labels.get(id)!==label)return null;
      if(label||!labels.has(id))labels.set(id,label);
    }
    edges.push([m[1],m[3]]);
  }
  for(const [id,label] of labels)if(label===undefined)labels.set(id,id);
  if(!edges.length)return null;
  // Layer a directed acyclic graph by longest path from a root.
  // This supports both chains and the two-input grammar diagram.
  const ranks=new Map(), remaining=new Set(labels.keys());
  while(remaining.size){
    const ready=[...remaining].filter(k=>edges.filter(e=>e[1]===k).every(e=>ranks.has(e[0])));
    if(!ready.length)return null; // cycles are outside this subset
    for(const k of ready){
      const parents=edges.filter(e=>e[1]===k).map(e=>ranks.get(e[0])+1);
      ranks.set(k,Math.max(0,...parents));remaining.delete(k);
    }
  }
  const layers=Array.from({length:Math.max(...ranks.values())+1},(_,i)=>[...labels.keys()].filter(k=>ranks.get(k)===i));
  const width=820,height=layers.length*100+8;
  const id='diagram-'+(++diagramCount), file='diagrams/'+slug+'-'+diagramCount+'.svg';
  const geometry=new Map();
  for(const [i,layer] of layers.entries())for(const [j,k] of layer.entries()){
    const step=width/layer.length,w=Math.min(step-30,720);
    geometry.set(k,{x:step*(j+.5),y:8+i*100,w});
  }
  const arrows=edges.map(([from,to])=>{
    const a=geometry.get(from),b=geometry.get(to);
    return '<path d="M'+a.x+' '+(a.y+62)+' C'+a.x+' '+(a.y+80)+' '+b.x+' '+(b.y-18)+' '+b.x+' '+(b.y-4)+'" fill="none" stroke="#64748b" stroke-width="1.8" marker-end="url(#'+id+')"/>';
  }).join('');
  const nodes=[...geometry].map(([key,{x,y,w}])=>{
    const label=labels.get(key), split=label.split(' — ');
    const terminal=!edges.some(e=>e[0]===key);
    const fontSize=w<500?15:19;
    const texts=split.length===2
      ? '<text x="'+x+'" y="'+(y+25)+'" class="title" style="font-size:'+fontSize+'px">'+xml(split[0])+'</text><text x="'+x+'" y="'+(y+46)+'" class="sub">'+xml(split[1])+'</text>'
      : '<text x="'+x+'" y="'+(y+36)+'" class="title" style="font-size:'+fontSize+'px">'+xml(label)+'</text>';
    return '<rect x="'+(x-w/2)+'" y="'+y+'" width="'+w+'" height="62" rx="9" fill="'+(terminal?'#fdf2f8':'#f5f3ff')+'" stroke="'+(terminal?'#be185d':'#7c3aed')+'"/>'+texts;
  }).join('');
  const alt=edges.map(([from,to])=>labels.get(from)+' → '+labels.get(to)).join('; ');
  write('public/'+file,'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 '+width+' '+height+'" role="img" aria-label="'+xml(alt)+'"><title>'+xml(alt)+'</title><style>text{font-family:system-ui,sans-serif;text-anchor:middle;fill:#27213c}.title{font-weight:600}.sub{font-size:15px;fill:#514766}</style><defs><marker id="'+id+'" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0 0L8 4L0 8Z" fill="#64748b"/></marker></defs>'+arrows+nodes+'</svg>');
  return {file,alt};
}

// Rewrite relative links without modifying the canonical repository documents.
// Outside code spans, escape raw type angle brackets for Vue's Markdown compiler.
function prepareMarkdown(text,slug){
  let fence=null,mermaid=null;
  const result=[];
  for(const line of text.split(/\r?\n/)){
    if(mermaid!==null){
      if(/^\s*\x60{3,}\s*$/.test(line)){
        const source=mermaid.join('\n'), rendered=renderFlowchart(source,slug);
        if(rendered)result.push('!['+rendered.alt+'](/'+rendered.file+')','','::: details Diagram source','\x60\x60\x60text',source,'\x60\x60\x60',':::','');
        else result.push('\x60\x60\x60text',source,'\x60\x60\x60');
        mermaid=null;
      }else mermaid.push(line);
      continue;
    }
    const marker=line.match(/^\s*(\x60{3,}|~{3,})(.*)$/);
    if(marker){
      if(fence){if(marker[1][0]===fence[0]&&marker[1].length>=fence.length&&!marker[2].trim())fence=null;result.push(line);continue}
      if(marker[2].trim()==='mermaid'&&marker[1]==='\x60\x60\x60'){mermaid=[];continue}
      fence=marker[1];result.push(line);continue;
    }
    if(fence){result.push(line);continue}
    let transformed=line.replace(/\]\(([^)]+)\)/g,(match,target)=>{
      if(/^(?:[a-z]+:|\/|#)/i.test(target))return match;
      const [file,anchor]=target.split('#');
      if(pages[file])return '](./'+pages[file]+(anchor?'#'+anchor:'')+')';
      return ']('+github+file+(anchor?'#'+anchor:'')+')';
    });
    transformed=transformed.split(/(\x60[^\x60]*\x60)/g).map((part,i)=>{
      if(i%2===1)return /^\s*\|/.test(line)?part.replace(/(?<!\\)\|/g,'\\|'):part;
      return part.replace(/</g,'&lt;').replace(/>/g,'&gt;');
    }).join('');
    // Restore blockquote marker (and only the marker).
    if(/^>\s/.test(line))transformed=transformed.replace(/^&gt;/,'>');
    result.push(transformed);
  }
  assert.equal(mermaid,null,'unclosed Mermaid block in '+slug);
  return result.join('\n');
}

for(const [source,destination] of Object.entries(pages))write(destination,prepareMarkdown(read(source),destination.replace('.md','')));

const intro = `---
layout: home
title: Topology and Policy Atlas
hero:
  name: "RxJS"
  text: "Topology and Policy Atlas"
  tagline: "From Typed Topology to Policy to Operator."
  actions:
    - theme: brand
      text: Start with the Atlas
      link: /atlas
    - theme: alt
      text: Explore all 114 operators
      link: /operators/
    - theme: alt
      text: GitHub
      link: https://github.com/hansschenker/rxjs-topology-policy
features:
  - title: M01 · Atlas
    details: Ten typed structures and the complete RxJS 7.8.2 pipeable export inventory.
    link: /atlas
  - title: M02 · Vocabulary
    details: Seventy-two descriptive policy choices normalized to 29 reusable building blocks.
    link: /normalization
  - title: M03 · Grammar
    details: 127 construction cases with explicit operands, ports and connection ownership.
    link: /grammar
  - title: M04 · Algebra
    details: Conditional composition laws, assumptions and counterexamples.
    link: /algebra
  - title: M05 · Implementation
    details: A class-free policy compiler targeting RxJS 7.8.2.
    link: /implementation
  - title: M06 · Verification
    details: Differential traces, runtime checks and the documented acceptance result.
    link: /verification
---

<div class="atlas-stats">
  <div><strong>10</strong><span>Topologies</span></div>
  <div><strong>29</strong><span>Normalized terms</span></div>
  <div><strong>114</strong><span>Operator profiles</span></div>
  <div><strong>960</strong><span>Passed trace comparisons</span></div>
</div>

## A different way to learn RxJS

Learn the architecture and behavior, then derive the operators. The [project overview](/overview) explains the two dimensions, while the [operator directory](/operators/) connects each native operator to its M01, M02 and M03 analysis.

The named vocabulary is a teaching convention, not a proven minimum. The verification results cover a declared finite test domain, not every possible execution.

Created by Hans Schenker with the help of OpenAI ChatGPT (GPT-6.2).
`;
write('index.md',intro);
const topoOrder=Object.values(a.topologies);
const operators=a.operators;
assert.equal(operators.length,114);
assert.equal(new Set(operators.map(o=>o.name)).size,114);
let directory='# Operator directory\n\nAll 114 public pipeable names in RxJS 7.8.2, including aliases and deprecated names. Each name is listed once under its primary TDT pattern. Secondary patterns appear in the operator reference. Use local search or navigate the lists below.\n\n';
directory+='[Full operator atlas](/atlas) · [Normalized atlas](/normalized-atlas) · [Grammar atlas](/grammar-atlas)\n\n';
for(const topo of topoOrder){
 const list=operators.filter(o=>o.topologies[0]===topo);
 if(!list.length)continue;
 directory+='## '+topo+' ('+list.length+')\n\n'+table(['Operator','Behavior'],list.map(o=>['['+o.name+'](./'+o.name+'.md)',o.behavior]))+'\n\n';
}
write('operators/index.md',directory);
for(const o of operators){
 const np=normalizeProfiles.get(o.name),gp=grammarProfiles.get(o.name);
 assert.ok(np&&gp,o.name);
 const policyRows=o.policies.map(p=>{
   const [family,k]=p.split('.'),r=recipes.get(p);
   assert.ok(r,o.name+' '+p);
   return [code(p),a.policyFamilies[family][k],r.recipe];
 });
 const normalizedRows=np.normalizedTerms.map(p=>{const [group,k]=p.split('.');return [code(p),n.groups[group][k]]});
 let body='---\ntitle: '+o.name+'\nprev: false\nnext: false\n---\n\n# '+o.name+'\n\n[All operators](./index.md) · [M01](/atlas) · [M02](/normalization) · [M03](/grammar)\n\n'+o.behavior+'\n\n## M01 — Typed topology\n\n**Primary:** '+o.topologies[0]+'\n\n**Structural patterns:** '+o.topologies.join(' + ')+'\n\n**Import paths:** '+o.imports.map(code).join(', ')+'\n\n'+table(['Qualified policy','Meaning','Normalization recipe'],policyRows)+'\n\n## M02 — Normalized vocabulary\n\n'+table(['Term','Meaning'],normalizedRows)+'\n\n## M03 — Grammar cases\n\n';
 for(const v of gp.variants){
   const b=cases.get(v.caseId), contract=g.contracts[b.contract];
   assert.ok(b&&contract,o.name);
   const operands=Object.entries(b.required).map(([k,v])=>[code(k),code(v),'Required',g.operandKinds[v]]).concat(Object.entries(b.optional).map(([k,v])=>[code(k),code(v),'Optional',g.operandKinds[v]]));
   body+='### '+v.caseId+'\n\n'+table(['Property','Value'],[['Typed ports',code(b.signature)],['Owner',code(contract.owner)],['Choices',Object.entries(b.choices).map(([k,v])=>code(k+' = '+v)).join(', ')]])+'\n\n'+b.detail+'\n\n';
   body+=operands.length?table(['Operand','Kind','Presence','Meaning'],operands)+'\n\n':'No explicit operands in this grammar case.\n\n';
   body+='**Roles:** '+contract.roles.map(code).join(', ')+'\n\n**Ordered contract sketch**\n\n'+contract.rules.map((r,i)=>(i+1)+'. '+r).join('\n')+'\n\n**Terminal:** '+contract.terminal+'\n\n**Teardown:** '+contract.teardown+'\n\n';
   const config=Object.fromEntries(Object.keys(b.required).map(k=>[k,k]));
   // Show the exact symbolic recipe rather than invented business callback implementations.
   body+='::: details Symbolic compiler recipe\n\x60\x60\x60json\n'+JSON.stringify(v.recipe,null,2)+'\n\x60\x60\x60\n:::\n\n';
 }
 body+='## M06 — Verification\n\nThis profile is included in the [differential verification](/verification) and [acceptance record](/acceptance). The tests cover representative finite, empty, error and cancellation scenarios; they are not a proof for all executions.\n\n[Native export inventory](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/operators/index.ts) · [Root exports](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/index.ts) · [Compiler source]('+github+'src/compiler.mjs)\n\n';
 // Operator pages are generated directly, so preserve their intentional internal links.
 // Escape type markup outside code; table literals already have escaped pipes.
 const lines=body.split('\n');let inCode=false;
 body=lines.map(line=>{if(/^\x60{3}/.test(line)){inCode=!inCode;return line}if(inCode)return line;return line.split(/(\x60[^\x60]*\x60)/g).map((p,i)=>i%2?p:p.replace(/</g,'&lt;').replace(/>/g,'&gt;')).join('')}).join('\n');
 write('operators/'+o.name+'.md',body);
}
const manifest={canonicalPages:Object.values(pages),operatorPages:operators.map(o=>'operators/'+o.name+'.md'),diagramCount};
write('manifest.json',JSON.stringify(manifest,null,2)+'\n');
console.log('Prepared '+manifest.canonicalPages.length+' canonical analyses, '+manifest.operatorPages.length+' operator pages and '+diagramCount+' static diagrams.');
