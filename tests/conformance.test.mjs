import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import GithubSlugger from 'github-slugger';
import { validate, render } from '../scripts/validate.mjs';

function fixture(content, run) {
  const temp = fs.mkdtempSync(path.join(os.tmpdir(), 'prompt-test-'));
  const dir = path.join(temp, 'test-prompt'); fs.mkdirSync(dir);
  fs.writeFileSync(path.join(dir, 'PROMPT.md'), content);
  try { run(dir, temp); } finally { fs.rmSync(temp, { recursive: true, force: true }); }
}
const doc = (header, body = 'Do the task.') => `---\n${header}\n---\n\n${body}\n`;
const good = 'name: test-prompt\ndescription: A useful test prompt.';

test('Thai and decomposed Unicode heading links match GitHub-style identifiers', () => {
  for (const heading of ['สวัสดี', 'การตั้งค่า', 'cafe\u0301']) {
    const slug = new GithubSlugger().slug(heading);
    fixture(doc(good, `# ${heading}\n\n[heading](#${encodeURIComponent(slug)})`), dir => assert.deepEqual(validate(dir).errors, []));
  }
});

test('minimal prompt and unresolved external capabilities are valid', () => fixture(doc(`${good}\nskills: [remote:missing]\nmcp: [missing-server]`, 'Use remote:missing and missing-server when available.'), dir => assert.deepEqual(validate(dir).errors, [])));
test('rejects invalid documents for the expected reason', async t => {
  const cases = [
    ['missing description','name: test-prompt','required property'],
    ['bad name','name: Test--Prompt\ndescription: yes','pattern'],
    ['unknown field',`${good}\ntags: [x]`,'additional properties'],
    ['duplicate yaml key',`${good}\nname: test-prompt`,'Invalid YAML'],
    ['bad yaml',`${good}\narguments: [`,'Invalid YAML'],
    ['bad argument',`${good}\narguments:\n  - name: Bad\n    description: Test`,'pattern'],
    ['duplicate argument',`${good}\narguments:\n  - {name: goal, description: One}\n  - {name: goal, description: Two}`,'duplicate argument'],
    ['metadata types',`${good}\nmetadata: {count: 4}`,'must be string'],
  ];
  for (const [name, header, expected] of cases) await t.test(name, () => fixture(doc(header), dir => assert.ok(validate(dir).errors.some(e => e.includes(expected)), validate(dir).errors.join('; '))));
});
test('detects undeclared placeholders but permits escaped placeholders', () => fixture(doc(`${good}\narguments:\n  - {name: topic, description: Topic}`, '{{unknown}} \\{{literal}} {{topic}}'), dir => {
  const r = validate(dir); assert.ok(r.errors.includes('undeclared argument: unknown')); assert.equal(r.errors.length, 1);
}));
test('rendering is single pass, handles escaped and missing values', () => {
  const data = { arguments: [{name:'first'}, {name:'second'}] };
  assert.throws(() => render(data, '{{first}}', {}), /missing required/);
  assert.equal(render(data, '{{first}} {{second}} \\{{first}}', {first:'{{second}}', second:'value'}), '{{second}} value {{first}}');
  assert.throws(() => render(data, '', {first:4, second:'value'}), /invalid argument value/);
});
test('rejects missing or escaping local references including symlinks', () => fixture(doc(`${good}\nskills: [./outside]`, 'Use ./outside. [file](../secret.txt)'), (dir, temp) => {
  fs.writeFileSync(path.join(temp, 'secret.txt'), 'secret'); fs.symlinkSync(temp, path.join(dir, 'outside'));
  const errors = validate(dir).errors; assert.ok(errors.some(e => e.includes('./outside'))); assert.ok(errors.some(e => e.includes('../secret.txt'))); assert.ok(errors.every(e => e.includes('outside package root')));
}));
test('accepts contained local skill and file reference', () => fixture(doc(`${good}\nskills: [./skill]`, 'Use ./skill. [details](details.md)'), dir => {
  fs.mkdirSync(path.join(dir,'skill')); fs.writeFileSync(path.join(dir,'skill','SKILL.md'),'# skill'); fs.writeFileSync(path.join(dir,'details.md'),'details'); assert.deepEqual(validate(dir).errors, []);
}));
test('validates reference-style links and skill file symlink escapes', () => fixture(doc(`${good}\nskills: [./skill]`, 'Use ./skill. [reference][id]\n\n[id]: ../outside.md'), (dir, temp) => {
  fs.writeFileSync(path.join(temp, 'outside.md'), 'secret'); fs.mkdirSync(path.join(dir, 'skill'));
  fs.symlinkSync(path.join(temp, 'outside.md'), path.join(dir, 'skill', 'SKILL.md'));
  const errors = validate(dir).errors; assert.ok(errors.some(e => e.includes('./skill'))); assert.ok(errors.some(e => e.includes('../outside.md')));
}));
test('rejects non UTF-8 input', () => fixture(doc(good), dir => {
  fs.writeFileSync(path.join(dir, 'PROMPT.md'), Buffer.from([0xff]));
  assert.ok(validate(dir).errors.length);
}));

test('inherited properties do not satisfy required arguments', () => {
  assert.throws(() => render({arguments: [{name: 'constructor'}]}, '{{constructor}}'), /missing required/);
  assert.equal(render({arguments: [{name: 'constructor'}]}, '{{constructor}}', {constructor: 'safe'}), 'safe');
});

test('rejects a PROMPT.md symlink that escapes its package', () => fixture(doc(good), (dir, temp) => {
  const entry = path.join(dir, 'PROMPT.md');
  fs.renameSync(entry, path.join(temp, 'external.md'));
  fs.symlinkSync(path.join(temp, 'external.md'), entry);
  assert.match(validate(dir).errors.join('; '), /outside package root/);
}));

test('accepts safe YAML aliases', () => fixture(doc('name: test-prompt\ndescription: &description A useful test prompt.\nmetadata: {copy: *description}'), dir => {
  assert.deepEqual(validate(dir).errors, []);
}));

test('reference validator rejects excessive alias expansion within its documented limit', () => {
  const aliases = Array.from({ length: 105 }, (_, index) => `  key${index}: *item`).join('\n');
  fixture(doc(`${good}\nmetadata:\n  original: &item value\n${aliases}`), dir => {
    assert.ok(validate(dir).errors.some(error => /alias count/i.test(error)));
  });
});
