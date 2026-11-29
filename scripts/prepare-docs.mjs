import fs from 'node:fs';
const output = 'website/src/content/docs';
fs.mkdirSync(`${output}/guides`, { recursive: true });
fs.mkdirSync(`${output}/reference`, { recursive: true });
for (const file of fs.readdirSync('docs').filter(name => name.endsWith('.md'))) {
  const contents = fs.readFileSync(`docs/${file}`, 'utf8').replaceAll('](../conformance/cases.json)', '](../../conformance/cases.json)').replaceAll('](../schemas/prompt.schema.json)', '](../../schemas/prompt.schema.json)');
  const title = contents.match(/^# (.+)/)?.[1] ?? file;
  fs.writeFileSync(`${output}/guides/${file}`, `---\ntitle: ${JSON.stringify(title)}\n---\n\n${contents.replace(/^# .+\n/, '')}`);
}
const spec = fs.readFileSync('SPECIFICATION.md', 'utf8');
fs.writeFileSync(`${output}/reference/specification.md`, `---\ntitle: Specification\n---\n\n${spec.replace(/^# .+\n/, '')}`);

fs.mkdirSync('website/public/schemas', { recursive: true });
fs.copyFileSync('schemas/prompt.schema.json', 'website/public/schemas/prompt.schema.json');
fs.mkdirSync('website/public/conformance', { recursive: true });
fs.copyFileSync('conformance/cases.json', 'website/public/conformance/cases.json');
