import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import YAML from 'yaml';

function shell(source) {
  const result = spawnSync('/bin/sh', ['-c', source], { encoding: 'utf8' });
  assert.equal(result.status, 0, result.stderr);
  return result.stdout;
}
function blocks(file) {
  return [...fs.readFileSync(file, 'utf8').matchAll(/```sh\n([\s\S]*?)```/g)].map(match => match[1]);
}
test('specification review form asks for reproducible evidence', () => {
  const form = YAML.parse(fs.readFileSync('.github/ISSUE_TEMPLATE/spec-review.yml', 'utf8'));
  for (const id of ['revision', 'input', 'expected', 'observed']) {
    assert.ok(form.body.some(item => item.id === id && item.validations?.required === true), `missing required ${id}`);
  }
});
test('documented quickstart creates, validates, and renders the user package', () => {
  const temp = fs.mkdtempSync(path.join(os.tmpdir(), 'prompt-quickstart-'));
  try {
    const steps = blocks('docs/quickstart.md').map(step => step.replaceAll('/tmp/agent-prompts-quickstart', temp));
    assert.equal(steps.length, 4);
    assert.match(steps[0], /git clone/); assert.match(steps[0], /npm ci/);
    shell(steps[1]); assert.match(shell(steps[2]), /Valid prompt package/);
    assert.match(shell(steps[3]), /Explain message queues in plain language/);
  } finally { fs.rmSync(temp, { recursive: true, force: true }); }
});
test('documented client guide prepares a rendered prompt with all capabilities', () => {
  const temp = fs.mkdtempSync(path.join(os.tmpdir(), 'prompt-client-guide-'));
  try {
    const steps = blocks('docs/client-integration.md'); assert.equal(steps.length, 1);
    const command = steps[0].replaceAll('/tmp/prompt-values.json', path.join(temp, 'values.json')).replaceAll('/tmp/prompt-inventory.json', path.join(temp, 'inventory.json'));
    const result = JSON.parse(shell(command));
    assert.equal(result.formatVersion, '0.1'); assert.equal(result.references.length, 4);
    assert.ok(result.references.every(item => item.status === 'resolved'));
    assert.match(result.rendered, /a neighborhood library/);
  } finally { fs.rmSync(temp, { recursive: true, force: true }); }
});
