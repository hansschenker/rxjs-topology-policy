import { defineConfig } from 'vitepress';

const base = process.env.DOCS_BASE || '/';
if (!base.startsWith('/') || !base.endsWith('/')) throw new Error('DOCS_BASE must begin and end with /');

export default defineConfig({
  title: 'RxJS Topology & Policy',
  description: 'From Typed Topology to Policy to Operator — a complete RxJS 7.8.2 atlas.',
  lang: 'en',
  srcDir: 'content',
  base,
  lastUpdated: false,
  appearance: true,
  themeConfig: {
    siteTitle: 'RxJS Topology & Policy',
    nav: [
      { text: 'Overview', link: '/overview' },
      { text: 'Milestones', link: '/atlas', activeMatch: '^/(atlas|normalization|normalized-atlas|grammar|grammar-atlas|algebra|implementation|verification|acceptance)' },
      { text: 'Operators', link: '/operators/', activeMatch: '^/operators/' },
      { text: 'GitHub', link: 'https://github.com/hansschenker/rxjs-topology-policy' }
    ],
    sidebar: [
      { text: 'Introduction', items: [
        { text: 'Project overview', link: '/overview' },
        { text: 'Operator directory · 114 names', link: '/operators/' },
        { text: 'Derivation principles', link: '/derivation' },
        { text: 'API boundary', link: '/api-boundary' }
      ] },
      { text: 'The six milestones', items: [
        { text: 'M01 · Operator atlas', link: '/atlas' },
        { text: 'M02 · Policy normalization', link: '/normalization' },
        { text: 'M02 · Normalized atlas', link: '/normalized-atlas' },
        { text: 'M03 · Policy grammar', link: '/grammar' },
        { text: 'M03 · Grammar atlas', link: '/grammar-atlas' },
        { text: 'M04 · Algebra', link: '/algebra' },
        { text: 'M05 · Implementation', link: '/implementation' },
        { text: 'M06 · Verification', link: '/verification' },
        { text: 'Acceptance record', link: '/acceptance' }
      ] }
    ],
    outline: { level: [2, 3], label: 'On this page' },
    search: { provider: 'local' },
    socialLinks: [{ icon: 'github', link: 'https://github.com/hansschenker/rxjs-topology-policy' }],
    footer: {
      message: 'From Typed Topology to Policy to Operator · RxJS 7.8.2',
      copyright: 'Created by Hans Schenker with the help of OpenAI ChatGPT (GPT-6.2).'
    }
  }
});
