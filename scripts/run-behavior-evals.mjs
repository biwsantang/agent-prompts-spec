import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';

const [agent, model, output, suite = 'suite.json'] = process.argv.slice(2);
if (!['codex', 'claude'].includes(agent) || !model || !output || !['suite.json', 'guidance-suite.json'].includes(suite)) {
  console.error('Usage: node scripts/run-behavior-evals.mjs <codex|claude> <model> <new-output-directory> [suite.json|guidance-suite.json]');
  process.exit(2);
}
const target = path.resolve(output);
const root = fs.realpathSync('.');
if (target === root || target.startsWith(root + path.sep)) throw new Error('Output must be outside the repository');
const temp = fs.mkdtempSync(path.join(os.tmpdir(), 'prompt-eval-suite-'));
try {
  fs.cpSync('authoring/evals/prompt-creator', temp, { recursive: true });
  for (const fixture of ['create', 'missing', 'boundary']) {
    fs.copyFileSync('SPECIFICATION.md', path.join(temp, 'fixtures', fixture, 'SPECIFICATION.md'));
  }
  const result = spawnSync('skillkit', ['eval', '--suite', path.join(temp, suite), '--skill', path.join(root, 'skills/prompt-creator'), '--agent', agent, '--model', model, '--output', target, '--allow-shell'], { stdio: 'inherit' });
  if (result.error) throw result.error;
  process.exitCode = result.status ?? 1;
} finally { fs.rmSync(temp, { recursive: true, force: true }); }
