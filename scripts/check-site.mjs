import { chromium } from 'playwright-core';
import AxeBuilder from '@axe-core/playwright';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import MarkdownIt from 'markdown-it';
import YAML from 'yaml';

const base = process.env.SITE_TEST_URL;
const executablePath = process.env.CHROME_PATH;
if (!base || !executablePath) throw new Error('Set SITE_TEST_URL and CHROME_PATH to test the running site.');
const baseUrl = new URL(base);
const assets = [
  ['schemas/prompt.schema.json', 'schemas/prompt.schema.json'],
  ['schemas/0.1/prompt.schema.json', 'schemas/prompt.schema.json'],
  ['conformance/cases.json', 'conformance/cases.json'],
  ['conformance/0.1/cases.json', 'conformance/cases.json']
];
for (const [url, source] of assets) {
  const response = await fetch(new URL(url, baseUrl));
  if (!response.ok) throw new Error(`${url}: HTTP ${response.status}`);
  assert.deepEqual(await response.json(), JSON.parse(fs.readFileSync(source, 'utf8')));
  console.log(`PASS published ${url}`);
}
const exportedSpec = await (await fetch(new URL('markdown/specification.md', baseUrl))).text();
assert.equal(exportedSpec, fs.readFileSync('SPECIFICATION.md', 'utf8'));
const record = await (await fetch(new URL('specification-source.json', baseUrl))).json();
assert.equal(record.formatVersion, '0.1');
assert.equal(record.status, 'draft');
assert.ok(record.sourceRevision === null || /^[a-f0-9]{40}$/.test(record.sourceRevision));
assert.ok(record.sourceDirty === null || typeof record.sourceDirty === 'boolean');
assert.equal(record.sha256, crypto.createHash('sha256').update(fs.readFileSync('SPECIFICATION.md')).digest('hex'));
const llms = await (await fetch(new URL('llms.txt', baseUrl))).text();
const markdownUrls = [...llms.matchAll(/\]\((https?:\/\/[^)]+\/markdown\/[^)]+\.md)\)/g)].map(match => new URL(match[1]));
const sourceSlugs = fs.readdirSync('docs').filter(name => name.endsWith('.md')).map(name => name.slice(0, -3));
const examples = fs.readdirSync('examples', { withFileTypes: true }).filter(entry => entry.isDirectory()).map(entry => entry.name);
const slugs = [...new Set([...sourceSlugs, ...examples.map(name => `example-${name}`)])].sort();
assert.deepEqual(markdownUrls.map(url => url.pathname.split('/').pop().slice(0, -3)).sort(), [...slugs, 'specification'].sort());
const markdownParser = new MarkdownIt();
for (const url of markdownUrls) {
  if (!url.pathname.startsWith(baseUrl.pathname)) throw new Error(`Markdown URL outside site base: ${url}`);
  const local = new URL(url.pathname.slice(baseUrl.pathname.length), baseUrl);
  const response = await fetch(local);
  const content = await response.text();
  if (!response.ok || !content.startsWith('# ')) throw new Error(`Invalid Markdown export: ${local}`);
  const slug = url.pathname.split('/').pop().slice(0, -3);
  if (slug !== 'specification' && sourceSlugs.includes(slug)) {
    const prefix = baseUrl.pathname.replace(/\/$/, '');
    const source = fs.readFileSync(`docs/${slug}.md`, 'utf8').replaceAll('](../conformance/cases.json)', `](${prefix}/conformance/0.1/cases.json)`).replaceAll('](../schemas/prompt.schema.json)', `](${prefix}/schemas/0.1/prompt.schema.json)`);
    if (['examples', 'example-create-website', 'changes'].includes(slug)) assert.ok(content.startsWith(source), 'generated page must start with source documentation');
    else assert.equal(content, source, `stale Markdown export: ${slug}`);
  }
  const tokens = markdownParser.parse(content, {});
  const headings = new Set(tokens.flatMap((token, index) => token.type === 'heading_open' ? [tokens[index + 1].content.toLowerCase().replace(/[^a-z0-9\s-]/g, '').trim().replace(/\s+/g, '-')] : []));
  for (const token of tokens) for (const child of token.children ?? []) {
    if (child.type !== 'link_open') continue;
    const href = child.attrGet('href');
    if (!href) continue;
    if (href.startsWith('#')) { if (!headings.has(decodeURIComponent(href.slice(1)))) throw new Error(`Broken Markdown anchor ${local}${href}`); continue; }
    const target = new URL(href, local);
    if (target.origin !== baseUrl.origin) continue;
    const linked = await fetch(target);
    if (!linked.ok) throw new Error(`Broken Markdown link ${target}: HTTP ${linked.status}`);
  }
}
const galleryExport = await (await fetch(new URL('markdown/examples.md', baseUrl))).text();
for (const name of examples) {
  assert.ok(galleryExport.includes(`example-${name}.md`), `missing gallery link ${name}`);
  const page = await (await fetch(new URL(`markdown/example-${name}.md`, baseUrl))).text();
  assert.ok(page.includes(fs.readFileSync(`examples/${name}/PROMPT.md`, 'utf8').trimEnd()), `missing source example ${name}`);
  const evaluation = `examples/${name}/evals/evals.json`;
  if (fs.existsSync(evaluation)) assert.ok(page.includes(fs.readFileSync(evaluation, 'utf8').trimEnd()), `missing evaluation plan ${name}`);
}
const detail = await (await fetch(new URL('markdown/example-create-website.md', baseUrl))).text();
const scenarioSource = fs.readFileSync('examples/create-website/examples/library-landing.md', 'utf8');
const scenarioHeader = /^---\s*\r?\n([\s\S]*?)\r?\n---\s*(?:\r?\n|$)/.exec(scenarioSource);
const scenarioMetadata = YAML.parse(scenarioHeader[1]);
assert.ok(detail.includes(scenarioMetadata.arguments.goal));
assert.ok(detail.includes('## Example response'));
assert.ok(detail.includes(scenarioSource.slice(scenarioHeader[0].length).trim().replace('../assets/library-landing.html', `${baseUrl.pathname.replace(/\/$/, '')}/showcase/create-website/library-landing.html`)));
for (const file of ['PROMPT.md', 'evals/evals.json', 'evals/files/library-brief.md']) assert.ok(detail.includes(fs.readFileSync(`examples/create-website/${file}`, 'utf8').trimEnd()), `missing example material ${file}`);
const artifact = await fetch(new URL('showcase/create-website/library-landing.html', baseUrl));
assert.equal(await artifact.text(), fs.readFileSync('examples/create-website/assets/library-landing.html', 'utf8'));
const changes = await (await fetch(new URL('markdown/changes.md', baseUrl))).text();
assert.ok(changes.includes(record.sha256));
if (record.sourceRevision) assert.ok(changes.includes(record.sourceRevision));
console.log(`PASS ${markdownUrls.length} Markdown exports and ${examples.length} source examples`);

const browser = await chromium.launch({ executablePath, headless: true, args: ['--no-sandbox'] });
try {
  const routes = ['', ...slugs.map(slug => `guides/${slug}/`), 'reference/specification/'];
  const cache = new Map();
  for (const width of [390, 1440]) for (const route of routes) {
    const context = await browser.newContext({ viewport: { width, height: 900 } });
    const page = await context.newPage();
    const response = await page.goto(new URL(route, baseUrl).href, { waitUntil: 'networkidle' });
    if (!response?.ok()) throw new Error(`${route}: HTTP ${response?.status()}`);
    if (width === 390) {
      const links = await page.locator('a[href]').evaluateAll(nodes => nodes.map(node => node.href));
      for (const href of new Set(links)) {
        const url = new URL(href);
        if (url.origin !== baseUrl.origin) continue;
        const fragment = url.hash ? decodeURIComponent(url.hash.slice(1)) : null;
        url.hash = '';
        if (!cache.has(url.href)) {
          const checked = await page.request.get(url.href);
          if (!checked.ok()) throw new Error(`Broken site link ${url.href}: HTTP ${checked.status()}`);
          cache.set(url.href, fragment || checked.headers()['content-type']?.includes('text/html') ? await checked.text() : '');
        }
        if (fragment) {
          const exists = await page.evaluate(({ html, id }) => !!new DOMParser().parseFromString(html, 'text/html').getElementById(id), { html: cache.get(url.href), id: fragment });
          if (!exists) throw new Error(`Broken anchor ${url.href}#${fragment}`);
        }
      }
    }
    // Compare rendered code with its Markdown source: syntax highlighting wraps each
    // line separately, and empty lines can contain a placeholder newline.
    if (route) {
      const slug = route === 'reference/specification/' ? 'specification' : route.split('/')[1];
      const markdown = await (await fetch(new URL(`markdown/${slug}.md`, baseUrl))).text();
      const expected = markdownParser.parse(markdown, {}).filter(token => token.type === 'fence' || token.type === 'code_block').map(token => token.content.replace(/\n$/, ''));
      const rendered = await page.locator('main pre code').evaluateAll(nodes => nodes.map(node => {
        const lines = [...node.querySelectorAll('.ec-line .code')];
        return lines.length ? lines.map(line => line.textContent.replaceAll('\n', '')).join('\n') : node.textContent.replace(/\n$/, '');
      }));
      assert.deepEqual(rendered, expected, `${route}: rendered code differs from Markdown source`);
      const overflowingMarkdown = await page.locator("main pre[data-language='markdown']").evaluateAll(nodes => nodes.filter(node => node.scrollWidth > node.clientWidth + 1).length);
      assert.equal(overflowingMarkdown, 0, `${route}: Markdown examples must wrap within their code blocks`);
    }
    if (route === 'guides/example-create-website/') {
      assert.equal(await page.locator('main h2#example-response').count(), 1, 'example response must be visible');
    }
    if (await page.evaluate(() => document.documentElement.scrollWidth > innerWidth)) throw new Error(`${route}: page overflows at ${width}px`);
    const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();
    if (results.violations.length) throw new Error(`${route} ${width}px: ${JSON.stringify(results.violations.map(v => ({ id: v.id, impact: v.impact, nodes: v.nodes.map(n => n.html) })))}`);
    console.log(`PASS ${route || 'home'} ${width}px accessibility and layout`);
    await context.close();
  }
} finally { await browser.close(); }
