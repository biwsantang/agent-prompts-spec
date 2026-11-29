import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';

const roots = ['README.md', 'CONTRIBUTING.md', 'CHANGELOG.md', 'SPECIFICATION.md', 'astro.config.mjs', 'docs', 'examples', 'scripts', 'skills', 'tests', 'authoring', 'conformance', 'integrations'];
let failures = 0;
function visit(file) {
  if (!fs.existsSync(file)) return;
  if (fs.statSync(file).isDirectory()) { for (const entry of fs.readdirSync(file)) visit(path.join(file, entry)); return; }
  if (!/\.(md|mjs|json)$/.test(file)) return;
  const text = fs.readFileSync(file, 'utf8');
  if (!text.endsWith('\n') || /[\t ]+$/m.test(text)) { console.error(`${file}: trailing whitespace or missing final newline`); failures++; }
  if (file.endsWith('.mjs')) {
    const result = spawnSync(process.execPath, ['--check', file], { encoding: 'utf8' });
    if (result.status !== 0) { console.error(`${file}: ${result.stderr}`); failures++; }
  }
  if (file.endsWith('.json')) try { JSON.parse(text); } catch (error) { console.error(`${file}: ${error.message}`); failures++; }
}
for (const root of roots) visit(root);
if (failures) process.exitCode = 1; else console.log('Source formatting, JSON parsing, and JavaScript syntax pass');
