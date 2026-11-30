import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { validate } from '../scripts/validate.mjs';
import { inspectExamples } from '../scripts/examples.mjs';

const prompt = '---\nname: sample\ndescription: Explain a topic.\nmetadata: {version: "2"}\narguments:\n  - {name: topic, description: Topic}\n---\n\nExplain {{topic}}.\n';
function fixture(fn) {
  const temp = fs.mkdtempSync(path.join(os.tmpdir(), 'prompt-examples-'));
  try {
    const root = path.join(temp, 'sample'); fs.mkdirSync(root);
    fs.writeFileSync(path.join(root, 'PROMPT.md'), prompt);
    const add = (name, content) => { const file = path.join(root, 'examples', name); fs.mkdirSync(path.dirname(file), { recursive: true }); fs.writeFileSync(file, content); };
    fn(root, add);
  } finally { fs.rmSync(temp, { recursive: true, force: true }); }
}
function inspect(root) { const result = validate(root); assert.equal(result.status, 'valid', result.errors.join('; ')); return inspectExamples(root, result.data, result.body); }

test('discovers standalone and directory examples and renders only complete inputs', () => fixture((root, add) => {
  add('z.md', '# Legacy example\n');
  add('a.md', '---\ntitle: First\nkind: illustrative\narguments:\n  topic: |\n    queues\n    and retries\n---\n\n## Result\nExample.\n');
  add('scenario/README.md', '---\ntitle: Observed\nkind: observed\nprompt-version: "1"\narguments: {topic: queues}\n---\n\n## Result\nObserved.\n');
  add('assets/README.md', '# Supporting asset, not an example\n');
  const found = inspect(root);
  assert.deepEqual(found.map(item => item.path), ['examples/a.md', 'examples/scenario/README.md', 'examples/z.md']);
  assert.equal(found[0].kind, 'illustrative'); assert.match(found[0].renderedPrompt, /queues\nand retries/);
  assert.equal(found[1].kind, 'observed'); assert.equal(found[1].revisionStatus, 'different'); assert.equal(found[1].currentPromptVersion, '2');
  assert.equal(found[2].kind, 'unspecified'); assert.deepEqual(found[2].missingArguments, ['topic']); assert.equal(found[2].renderedPrompt, null);
  const cli = spawnSync(process.execPath, ['scripts/agent-prompts.mjs', 'examples', root], { encoding: 'utf8' });
  assert.equal(cli.status, 0); assert.equal(JSON.parse(cli.stdout).examples[2].complete, false);
}));

test('reports invalid example metadata without invalidating the prompt package', () => fixture((root, add) => {
  add('unknown.md', '---\narguments: {other: value}\nkind: observed\n---\n\n## Result\nExample.\n');
  add('wrong.md', '---\narguments: {topic: 12}\nkind: invented\n---\n\nExample.\n');
  add('bad.md', '---\n- not\n- a mapping\n---\n\nExample.\n');
  add('null.md', '---\narguments: null\n---\n\nExample.\n');
  const found = inspect(root);
  assert.ok(found.find(item => item.path.endsWith('unknown.md')).errors.some(error => error.includes('undeclared example argument: other')));
  assert.ok(found.find(item => item.path.endsWith('wrong.md')).errors.some(error => error.includes('must be a string')));
  assert.ok(found.find(item => item.path.endsWith('wrong.md')).errors.some(error => error.includes('kind must be')));
  assert.ok(found.find(item => item.path.endsWith('bad.md')).errors.some(error => error.includes('must be a mapping')));
  assert.ok(found.find(item => item.path.endsWith('null.md')).errors.some(error => error.includes('arguments must be a mapping')));
  assert.ok(found.every(item => item.renderedPrompt === null));
  const cli = spawnSync(process.execPath, ['scripts/agent-prompts.mjs', 'examples', root], { encoding: 'utf8' });
  assert.equal(cli.status, 1); assert.equal(JSON.parse(cli.stdout).examples.length, 4);
}));

test('omitted examples and prompts with no arguments remain usable', () => fixture((root, add) => {
  assert.deepEqual(inspect(root), []);
  fs.writeFileSync(path.join(root, 'PROMPT.md'), '---\nname: sample\ndescription: A task.\n---\n\nDo the task.\n');
  add('context.md', '## Context\nA small change.\n\n## Result\nA possible review.\n');
  const [example] = inspect(root); assert.equal(example.complete, true); assert.equal(example.kind, 'unspecified');
  assert.match(example.renderedPrompt, /Do the task/);
}));

test('rejects escaping asset paths at package validation and skips symlink examples', () => fixture((root, add) => {
  add('case.md', '[image](../../outside.png)\n');
  assert.equal(validate(root).status, 'invalid');
  fs.writeFileSync(path.join(root, 'examples', 'case.md'), 'Safe example.\n');
  fs.symlinkSync(path.join(root, 'examples', 'case.md'), path.join(root, 'examples', 'alias.md'));
  assert.deepEqual(inspect(root).map(item => item.path), ['examples/case.md']);
}));
