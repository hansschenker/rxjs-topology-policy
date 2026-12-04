# Documentation website

The Markdown analyses and JSON catalogues in the repository root remain canonical. `scripts/prepare-docs.mjs` generates `docs/content` from them; do not edit generated files. VitePress serves and builds those pages using the Vite development server and bundler.

## Local development

Node.js 22+:

```sh
npm install
npm run docs:dev
```

The site includes a landing page, the complete twelve canonical documents, a milestone sidebar, local search, light/dark mode and 114 individual operator pages generated from M01/M02/M03. The reference pages show topology, policy definitions, normalized terms, legal grammar cases, operands, owner, lifecycle and symbolic compiler recipes. M06 acceptance links preserve the tested scope.

## Production build

```sh
npm run docs:build
npm run docs:preview
npm run docs:verify
```

Output: `docs/.vitepress/dist/`. The verification checks all 128 expected HTML routes, the operator page sections, and static diagram assets. Existing simple acyclic, top-to-bottom Mermaid flowcharts are rendered to accessible SVGs with their original source available; other future Mermaid syntax is displayed as text until a renderer is added.

The default base is `/`. For GitHub Pages project hosting use `DOCS_BASE=/rxjs-topology-policy/ npm run docs:build`. PowerShell: `$env:DOCS_BASE='/rxjs-topology-policy/'; npm run docs:build`.

CI builds and checks the static site. This change does not enable or deploy GitHub Pages; a publication step can be configured separately.

VitePress uses Vue internally for the documentation theme; the actual policy compiler remains framework-independent, RxJS-first and class-free.
