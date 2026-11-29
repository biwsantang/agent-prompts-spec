import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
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
  gallery += `| [${item.name}](#${item.name}) | ${item.metadata.description.replaceAll('|', '\\|')} | ${refs.replaceAll('|', '\\|')} |\n`;
}
for (const item of examples) {
  const fence = item.content.includes('```') ? '````' : '```';
  gallery += `\n## ${item.name}\n\nSource: \`examples/${item.name}/PROMPT.md\`\n\n${fence}markdown\n${item.content.trimEnd()}\n${fence}\n`;
}
guides.set('examples', gallery);
// These directories are generated in full; remove stale pages from earlier builds.
fs.rmSync(`${output}/guides`, { recursive: true, force: true });
fs.rmSync(`${publicDir}/markdown`, { recursive: true, force: true });
fs.mkdirSync(`${output}/guides`, { recursive: true });
fs.mkdirSync(`${output}/reference`, { recursive: true });
fs.mkdirSync(`${publicDir}/markdown`, { recursive: true });
for (const [slug, source] of guides) {
  const title = source.match(/^# (.+)/)?.[1] ?? slug;
  const contents = source.replaceAll('](../conformance/cases.json)', '](../../conformance/cases.json)').replaceAll('](../schemas/prompt.schema.json)', '](../../schemas/prompt.schema.json)');
  fs.writeFileSync(`${output}/guides/${slug}.md`, `---\ntitle: ${JSON.stringify(title)}\n---\n\n${contents.replace(/^# .+\n/, '')}`);
  const exported = source.replaceAll('](../conformance/cases.json)', `](${basePath}/conformance/0.1/cases.json)`).replaceAll('](../schemas/prompt.schema.json)', `](${basePath}/schemas/0.1/prompt.schema.json)`);
  fs.writeFileSync(`${publicDir}/markdown/${slug}.md`, exported);
}
const spec = fs.readFileSync('SPECIFICATION.md', 'utf8');
fs.writeFileSync(`${output}/reference/specification.md`, `---\ntitle: Specification\n---\n\n${spec.replace(/^# .+\n/, '')}`);
fs.writeFileSync(`${publicDir}/markdown/specification.md`, spec);
for (const dir of ['schemas', 'schemas/0.1', 'conformance', 'conformance/0.1']) fs.mkdirSync(`${publicDir}/${dir}`, { recursive: true });
for (const dest of ['schemas/prompt.schema.json', 'schemas/0.1/prompt.schema.json']) fs.copyFileSync('schemas/prompt.schema.json', `${publicDir}/${dest}`);
for (const dest of ['conformance/cases.json', 'conformance/0.1/cases.json']) fs.copyFileSync('conformance/cases.json', `${publicDir}/${dest}`);
const sourceRecord = { specification: 'SPECIFICATION.md', formatVersion: '0.1', status: 'draft', sha256: crypto.createHash('sha256').update(spec).digest('hex') };
fs.writeFileSync(`${publicDir}/specification-source.json`, JSON.stringify(sourceRecord, null, 2) + '\n');
const index = ['# Agent Prompts', '', '> Draft documentation and specification for the Agent Prompts format.', '', '## Documentation', ''];
for (const [slug, source] of guides) {
  const title = source.match(/^# (.+)/)?.[1] ?? slug;
  index.push(`- [${title}](${siteUrl}${basePath}/markdown/${slug}.md)`);
}
index.push(`- [Specification](${siteUrl}${basePath}/markdown/specification.md)`, '', '## Reference data', '', `- [0.1 draft JSON Schema](${siteUrl}${basePath}/schemas/0.1/prompt.schema.json)`, `- [0.1 draft conformance cases](${siteUrl}${basePath}/conformance/0.1/cases.json)`, '');
fs.writeFileSync(`${publicDir}/llms.txt`, index.join('\n'));
