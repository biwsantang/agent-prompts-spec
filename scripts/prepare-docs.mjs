import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import YAML from 'yaml';

const output = 'website/src/content/docs';
const publicDir = 'website/public';
const basePath = `/${(process.env.BASE_PATH || '/agent-prompts-spec').replace(/^\/+|\/+$/g, '')}`.replace(/^\/$/, '');
const siteUrl = (process.env.SITE_URL || 'https://biwsantang.github.io').replace(/\/$/, '');
const guides = new Map();
for (const file of fs.readdirSync('docs').filter(name => name.endsWith('.md')).sort()) {
  const source = fs.readFileSync(`docs/${file}`, 'utf8');
  guides.set(file.replace(/\.md$/, ''), source);
}
const examples = fs.readdirSync('examples', { withFileTypes: true }).filter(entry => entry.isDirectory()).map(entry => {
  const content = fs.readFileSync(path.join('examples', entry.name, 'PROMPT.md'), 'utf8');
  const match = /^---\s*\r?\n([\s\S]*?)\r?\n---/.exec(content);
  if (!match) throw new Error(`Invalid example frontmatter: ${entry.name}`);
  return { name: entry.name, content, metadata: YAML.parse(match[1]) };
}).sort((a, b) => a.name.localeCompare(b.name));
let gallery = guides.get('examples') + '\n| Prompt | Task | Capabilities |\n| --- | --- | --- |\n';
for (const item of examples) {
  const refs = [...(item.metadata.skills ?? []), ...(item.metadata.mcp ?? [])].join(', ') || 'None';
  gallery += `| [${item.name}](example-${item.name}.md) | ${item.metadata.description.replaceAll('|', '\\|')} | ${refs.replaceAll('|', '\\|')} |\n`;
}
for (const item of examples) {
  if (item.name === 'create-website') continue;
  const fence = item.content.includes('```') ? '````' : '```';
  let page = `# Example: ${item.name}\n\n${item.metadata.description}\n\n[Source package](https://github.com/biwsantang/agent-prompts-spec/tree/main/examples/${item.name}). Capability references are illustrative; their presence does not establish availability or authorization.\n\n## Source prompt\n\n${fence}markdown\n${item.content.trimEnd()}\n${fence}\n`;
  const evaluationPath = path.join('examples', item.name, 'evals/evals.json');
  if (fs.existsSync(evaluationPath)) page += `\n## Evaluation plan\n\nThis is a case definition, not a recorded result.\n\n\`\`\`json\n${fs.readFileSync(evaluationPath, 'utf8').trimEnd()}\n\`\`\`\n`;
  guides.set(`example-${item.name}`, page);
}
gallery += `\n[Explore the complete create-website package](${siteUrl}${basePath}/guides/example-create-website/), including its scenario, asset, and evaluation fixture.\n`;
guides.set('examples', gallery);
const sample = examples.find(item => item.name === 'create-website');
const scenarioSource = fs.readFileSync('examples/create-website/examples/library-landing.md', 'utf8');
const scenarioHeader = /^---\s*\r?\n([\s\S]*?)\r?\n---\s*(?:\r?\n|$)/.exec(scenarioSource);
const scenarioMetadata = scenarioHeader ? YAML.parse(scenarioHeader[1]) : {};
const scenario = scenarioSource.slice(scenarioHeader?.[0].length ?? 0)
  .replace(/^## /gm, '### ')
  .replace('../assets/library-layout.svg', `${basePath}/showcase/create-website/library-layout.svg`)
  .replace('../evals/files/library-brief.md', 'https://github.com/biwsantang/agent-prompts-spec/blob/main/examples/create-website/evals/files/library-brief.md');
const evaluation = fs.readFileSync('examples/create-website/evals/evals.json', 'utf8');
const brief = fs.readFileSync('examples/create-website/evals/files/library-brief.md', 'utf8');
const exampleValues = YAML.stringify({ arguments: scenarioMetadata.arguments ?? {} }, { lineWidth: 0 }).trimEnd();
guides.set('example-create-website', guides.get('example-create-website') + `\n\`\`\`\`markdown\n${sample.content.trimEnd()}\n\`\`\`\`\n\n## Illustrative scenario\n\nProvenance: ${scenarioMetadata.kind ?? 'unspecified'}. Argument values for the canonical prompt:\n\n\`\`\`yaml\n${exampleValues}\n\`\`\`\n\n${scenario}\n\n![Illustrative library layout; not a recorded execution](${basePath}/showcase/create-website/library-layout.svg)\n\n## Evaluation plan and fixture\n\nThese are input and expected outcome, not observed results.\n\n\`\`\`json\n${evaluation.trimEnd()}\n\`\`\`\n\n\`\`\`markdown\n${brief.trimEnd()}\n\`\`\`\n`);
const spec = fs.readFileSync('SPECIFICATION.md', 'utf8');
const gitRevision = spawnSync('git', ['rev-parse', 'HEAD'], { encoding: 'utf8' });
const gitStatus = spawnSync('git', ['status', '--porcelain'], { encoding: 'utf8' });
const revision = process.env.GITHUB_SHA || (gitRevision.status === 0 ? gitRevision.stdout.trim() : null);
const dirty = gitStatus.status === 0 ? gitStatus.stdout.trim().length > 0 : null;
const sourceRecord = { specification: 'SPECIFICATION.md', formatVersion: '0.1', status: 'draft', sourceRevision: revision, sourceDirty: dirty, sha256: crypto.createHash('sha256').update(spec).digest('hex') };
guides.set('changes', guides.get('changes') + `\n## This site build\n\n- Source revision: \`${revision ?? 'unavailable'}\`\n- Working tree: ${dirty === null ? 'unknown' : dirty ? 'contains uncommitted changes' : 'clean'} at build time\n- Specification SHA-256: \`${sourceRecord.sha256}\`\n\n[Machine-readable source record](${basePath}/specification-source.json).\n`);
// These directories are generated in full; remove stale pages from earlier builds.
fs.rmSync(`${output}/guides`, { recursive: true, force: true });
fs.rmSync(`${publicDir}/markdown`, { recursive: true, force: true });
fs.mkdirSync(`${output}/guides`, { recursive: true });
fs.mkdirSync(`${output}/reference`, { recursive: true });
fs.mkdirSync(`${publicDir}/markdown`, { recursive: true });
fs.mkdirSync(`${publicDir}/showcase/create-website`, { recursive: true });
fs.copyFileSync('examples/create-website/assets/library-layout.svg', `${publicDir}/showcase/create-website/library-layout.svg`);
for (const [slug, source] of guides) {
  const title = source.match(/^# (.+)/)?.[1] ?? slug;
  const contents = source.replaceAll('](../conformance/cases.json)', '](../../conformance/cases.json)').replaceAll('](../schemas/prompt.schema.json)', '](../../schemas/prompt.schema.json)').replace(/\]\(([a-z0-9-]+)\.md(#[^)]*)?\)/g, '](../$1/$2)');
  fs.writeFileSync(`${output}/guides/${slug}.md`, `---\ntitle: ${JSON.stringify(title)}\n---\n\n${contents.replace(/^# .+\n/, '')}`);
  const exported = source.replaceAll('](../conformance/cases.json)', `](${basePath}/conformance/0.1/cases.json)`).replaceAll('](../schemas/prompt.schema.json)', `](${basePath}/schemas/0.1/prompt.schema.json)`);
  fs.writeFileSync(`${publicDir}/markdown/${slug}.md`, exported);
}
fs.writeFileSync(`${output}/reference/specification.md`, `---\ntitle: Specification\n---\n\n${spec.replace(/^# .+\n/, '')}`);
fs.writeFileSync(`${publicDir}/markdown/specification.md`, spec);
for (const dir of ['schemas', 'schemas/0.1', 'conformance', 'conformance/0.1']) fs.mkdirSync(`${publicDir}/${dir}`, { recursive: true });
for (const dest of ['schemas/prompt.schema.json', 'schemas/0.1/prompt.schema.json']) fs.copyFileSync('schemas/prompt.schema.json', `${publicDir}/${dest}`);
for (const dest of ['conformance/cases.json', 'conformance/0.1/cases.json']) fs.copyFileSync('conformance/cases.json', `${publicDir}/${dest}`);
fs.writeFileSync(`${publicDir}/specification-source.json`, JSON.stringify(sourceRecord, null, 2) + '\n');
const index = ['# Agent Prompts', '', '> Draft documentation and specification for the Agent Prompts format.', '', '## Documentation', ''];
for (const [slug, source] of guides) {
  const title = source.match(/^# (.+)/)?.[1] ?? slug;
  index.push(`- [${title}](${siteUrl}${basePath}/markdown/${slug}.md)`);
}
index.push(`- [Specification](${siteUrl}${basePath}/markdown/specification.md)`, '', '## Reference data', '', `- [0.1 draft JSON Schema](${siteUrl}${basePath}/schemas/0.1/prompt.schema.json)`, `- [0.1 draft conformance cases](${siteUrl}${basePath}/conformance/0.1/cases.json)`, '');
fs.writeFileSync(`${publicDir}/llms.txt`, index.join('\n'));
