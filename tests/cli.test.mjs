import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';

const cli = path.resolve('scripts/agent-prompts.mjs');
const demo = path.resolve('integrations/demo-client.mjs');
function run(script, ...args) { return spawnSync(process.execPath, [script, ...args], { encoding: 'utf8' }); }
function setup(fn) {
  const temp = fs.mkdtempSync(path.join(os.tmpdir(), 'prompt-cli-'));
  try {
    const dir = path.join(temp, 'sample'); fs.mkdirSync(dir);
    fs.writeFileSync(path.join(dir, 'PROMPT.md'), '---\nname: sample\ndescription: Explain a topic.\narguments:\n  - {name: topic, description: The topic}\nskills: [example:explain]\n---\n\nUse `example:explain` to explain {{topic}}.\n');
    const args = path.join(temp, 'values.json'); fs.writeFileSync(args, JSON.stringify({ topic: 'queues' }));
    const inv = path.join(temp, 'inventory.json'); fs.writeFileSync(inv, JSON.stringify([{ kind: 'skill', reference: 'example:explain', identity: 'example-v1' }]));
    fn({ temp, dir, args, inv });
  } finally { fs.rmSync(temp, { recursive: true, force: true }); }
}
test('author creates, validates, reads, renders, and resolves a package', () => setup(({ dir, args, inv }) => {
  assert.equal(run(cli, 'validate', dir).status, 0);
  assert.equal(JSON.parse(run(cli, 'read', dir).stdout).name, 'sample');
  assert.equal(run(cli, 'render', dir, '--args', args).stdout.trim(), 'Use `example:explain` to explain queues.');
  assert.equal(JSON.parse(run(cli, 'resolve', dir, '--inventory', inv).stdout).references[0].identity, 'example-v1');
  const output = run(demo, dir, args, inv); assert.equal(output.status, 0, output.stderr); assert.match(JSON.parse(output.stdout).rendered, /explain queues/);
}));
test('client rejects missing or ambiguous capabilities and missing arguments', () => setup(({ temp, dir, args }) => {
  const inventory = path.join(temp, 'inventory.json'); fs.writeFileSync(inventory, '[]');
  const unresolved = run(cli, 'resolve', dir, '--inventory', inventory); assert.equal(unresolved.status, 1); assert.equal(JSON.parse(unresolved.stdout).references[0].status, 'missing');
  assert.equal(run(demo, dir, args, inventory).status, 1);
  assert.match(run(cli, 'render', dir).stderr, /missing required/);
  fs.writeFileSync(inventory, JSON.stringify([{kind:'skill',reference:'example:explain',identity:'a'},{kind:'skill',reference:'example:explain',identity:'b'}]));
  assert.equal(JSON.parse(run(cli, 'resolve', dir, '--inventory', inventory).stdout).references[0].status, 'ambiguous');
}));
test('author fixes a supporting link before the client can prepare the prompt', () => setup(({ dir, args, inv }) => {
  const examples = path.join(dir, 'examples');
  const assets = path.join(dir, 'assets');
  fs.mkdirSync(examples); fs.mkdirSync(assets);
  fs.writeFileSync(path.join(examples, 'case.md'), '[illustration](../assets/diagram.svg)');
  const invalid = run(cli, 'validate', dir);
  assert.equal(invalid.status, 1); assert.match(invalid.stderr, /diagram\.svg/);
  assert.equal(run(demo, dir, args, inv).status, 1);
  fs.writeFileSync(path.join(assets, 'diagram.svg'), '<svg/>');
  assert.equal(run(cli, 'validate', dir).status, 0);
  const ready = run(demo, dir, args, inv);
  assert.equal(ready.status, 0, ready.stderr); assert.match(JSON.parse(ready.stdout).rendered, /explain queues/);
}));
test('author fixes a Markdown anchor before the client can prepare the prompt', () => setup(({ dir, args, inv }) => {
  const examples = path.join(dir, 'examples'); fs.mkdirSync(examples);
  const guide = path.join(examples, 'guide.md');
  fs.writeFileSync(guide, '# Existing heading\n\n[details](#missing-heading)\n');
  const invalid = run(cli, 'validate', dir);
  assert.equal(invalid.status, 1); assert.match(invalid.stderr, /missing Markdown heading anchor/);
  assert.equal(run(demo, dir, args, inv).status, 1);
  fs.appendFileSync(guide, '\n## Missing heading\n');
  assert.equal(run(cli, 'validate', dir).status, 0);
  const ready = run(demo, dir, args, inv);
  assert.equal(ready.status, 0, ready.stderr); assert.match(JSON.parse(ready.stdout).rendered, /explain queues/);
}));
test('client reports unsupported version before schema errors', () => setup(({ dir }) => {
  fs.writeFileSync(path.join(dir, 'PROMPT.md'), '---\nname: wrong\nmetadata:\n  agent-prompts-version: "0.2"\nfuture: value\n---\n\nTask.\n');
  const result = run(cli, 'read', dir); assert.equal(result.status, 1); assert.match(result.stderr, /unsupported/);
}));

test('sample client prepares the multi-capability website example without invoking capabilities', () => {
  const temp = fs.mkdtempSync(path.join(os.tmpdir(), 'prompt-demo-'));
  try {
    const values = path.join(temp, 'values.json'); const inventory = path.join(temp, 'inventory.json');
    fs.writeFileSync(values, JSON.stringify({ goal: 'a library' }));
    const entries = [
      {kind:'skill',reference:'designkit:design',identity:'design-v1'},
      {kind:'skill',reference:'engkit:implement',identity:'implement-v1'},
      {kind:'skill',reference:'qakit:test',identity:'test-v1'},
      {kind:'mcp',reference:'playwright',identity:'browser-v1'}
    ];
    fs.writeFileSync(inventory, JSON.stringify(entries));
    const result = run(demo, path.resolve('examples/create-website'), values, inventory);
    assert.equal(result.status, 0, result.stderr);
    const parsed = JSON.parse(result.stdout); assert.equal(parsed.formatVersion, '0.1'); assert.equal(parsed.references.length, 4);
    assert.ok(parsed.references.every(item => item.status === 'resolved')); assert.match(parsed.rendered, /a library/);
    fs.writeFileSync(inventory, JSON.stringify(entries.slice(0, 3)));
    const missing = run(demo, path.resolve('examples/create-website'), values, inventory);
    assert.equal(missing.status, 1); assert.match(missing.stderr, /missing/);
  } finally { fs.rmSync(temp, { recursive: true, force: true }); }
});

test('CLI rejects declarations named only in frontmatter or fenced examples', () => setup(({ dir }) => {
  const file = path.join(dir, 'PROMPT.md');
  fs.writeFileSync(file, '---\nname: sample\ndescription: Review a UI.\nskills: [example:design]\nmcp: [figma]\n---\n\nDesign the UI.\n\n```text\nexample:design figma\n```\n');
  const invalid = run(cli, 'validate', dir);
  assert.equal(invalid.status, 1); assert.match(invalid.stderr, /example:design/); assert.match(invalid.stderr, /figma/);
  fs.appendFileSync(file, '\nInvoke `example:design` for the layout. Use `figma` for the selected design when available.\n');
  assert.equal(run(cli, 'validate', dir).status, 0);
}));

test('CLI rejects removed fields and requires all declared arguments', () => setup(({ temp, dir }) => {
  const file = path.join(dir, 'PROMPT.md');
  const body = '---\nname: sample\ndescription: Explain a topic.\narguments:\n  - {name: topic, description: Topic}\n  - {name: audience, description: Audience}\n---\n\nExplain {{topic}}.\n';
  fs.writeFileSync(file, body);
  const values = path.join(temp, 'incomplete.json'); fs.writeFileSync(values, JSON.stringify({topic: 'queues'}));
  const missing = run(cli, 'render', dir, '--args', values);
  assert.equal(missing.status, 1); assert.match(missing.stderr, /missing required argument: audience/);
  fs.writeFileSync(values, JSON.stringify({topic: 'queues', audience: ''}));
  assert.equal(run(cli, 'render', dir, '--args', values).status, 0);
  fs.writeFileSync(file, body.replace('description: Explain a topic.\n', 'description: Explain a topic.\ncompatibility: Workspace\n'));
  assert.equal(run(cli, 'validate', dir).status, 1);
  fs.writeFileSync(file, body.replace('description: Topic}', 'description: Topic, required: false}'));
  assert.equal(run(cli, 'validate', dir).status, 1);
}));
