import fs from 'node:fs';
import path from 'node:path';
let failures = 0;
for (const file of ['README.md','CONTRIBUTING.md','SPECIFICATION.md',...fs.readdirSync('docs').map(x => `docs/${x}`), 'skills/prompt-creator/SKILL.md']) {
  const text = fs.readFileSync(file, 'utf8');
  for (const match of text.matchAll(/\[[^\]]+\]\(([^\s)]+)\)/g)) {
    const target = match[1].split('#')[0];
    if (!target || /^(?:[a-z]+:|\/)/i.test(target)) continue;
    if (!fs.existsSync(path.resolve(path.dirname(file), target))) { console.error(`${file}: missing ${target}`); failures++; }
  }
}
if (failures) process.exitCode = 1; else console.log('Local documentation links pass');
