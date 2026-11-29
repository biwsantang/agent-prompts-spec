import { chromium } from 'playwright-core';
import AxeBuilder from '@axe-core/playwright';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const base = process.env.SITE_TEST_URL;
const executablePath = process.env.CHROME_PATH;
if (!base || !executablePath) throw new Error('Set SITE_TEST_URL and CHROME_PATH to test the running site.');
for (const asset of ['schemas/prompt.schema.json', 'conformance/cases.json']) {
  const response = await fetch(new URL(asset, base));
  if (!response.ok) throw new Error(`${asset}: HTTP ${response.status}`);
  assert.deepEqual(await response.json(), JSON.parse(fs.readFileSync(asset, 'utf8')));
  console.log(`PASS published ${asset}`);
}
const browser = await chromium.launch({ executablePath, headless: true, args: ['--no-sandbox'] });
try {
  for (const width of [390, 1440]) for (const route of ['', 'guides/quickstart/', 'guides/conformance/', 'guides/review/', 'reference/specification/']) {
    const context = await browser.newContext({ viewport: { width, height: 900 } });
    const page = await context.newPage();
    const response = await page.goto(new URL(route, base).href, { waitUntil: 'networkidle' });
    if (!response?.ok()) throw new Error(`${route}: HTTP ${response?.status()}`);
    const links = await page.locator('a[href]').evaluateAll(nodes => nodes.map(node => node.href));
    for (const href of new Set(links)) {
      const url = new URL(href);
      if (url.origin !== new URL(base).origin || url.hash) continue;
      const checked = await page.request.get(url.href);
      if (!checked.ok()) throw new Error(`Broken site link ${url.href}: HTTP ${checked.status()}`);
    }
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth > innerWidth);
    if (overflow) throw new Error(`${route}: page overflows at ${width}px`);
    const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();
    if (results.violations.length) throw new Error(`${route} ${width}px: ${JSON.stringify(results.violations.map(v => ({ id: v.id, impact: v.impact, nodes: v.nodes.map(n => n.html) })))}`);
    console.log(`PASS ${route || 'home'} ${width}px accessibility and layout`);
    await context.close();
  }
} finally { await browser.close(); }
