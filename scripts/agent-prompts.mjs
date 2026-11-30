#!/usr/bin/env node
import fs from 'node:fs';
import { validate, render, resolveCapabilities } from './validate.mjs';
import { inspectExamples } from './examples.mjs';

const usage = 'Usage: node scripts/agent-prompts.mjs <validate|read|render|resolve|examples> <prompt-directory> [--args values.json | --inventory inventory.json]';
const [command, directory, ...options] = process.argv.slice(2);
if (!['validate', 'read', 'render', 'resolve', 'examples'].includes(command) || !directory) { console.error(usage); process.exit(2); }
const expected = command === 'render' ? '--args' : command === 'resolve' ? '--inventory' : null;
if ((options.length && (options.length !== 2 || options[0] !== expected)) || (command === 'resolve' && options.length !== 2)) { console.error(usage); process.exit(2); }
const result = validate(directory);
if (result.status !== 'valid') {
  console.error(`${result.status}: ${result.errors.join('; ')}`);
  process.exit(1);
}
try {
  if (command === 'validate') console.log('Valid prompt package (structural checks only; review capability instructions; external references not resolved).');
  if (command === 'examples') {
    const examples = inspectExamples(directory, result.data, result.body);
    console.log(JSON.stringify({ examples }, null, 2));
    if (examples.some(example => example.errors.length)) process.exitCode = 1;
  }
  if (command === 'read') console.log(JSON.stringify(result.data, null, 2));
  if (command === 'render') {
    const values = options.length ? JSON.parse(fs.readFileSync(options[1], 'utf8')) : {};
    if (!values || typeof values !== 'object' || Array.isArray(values)) throw new Error('argument values must be a JSON object');
    process.stdout.write(render(result.data, result.body, values));
  }
  if (command === 'resolve') {
    const inventory = JSON.parse(fs.readFileSync(options[1], 'utf8'));
    const references = resolveCapabilities(result.data, inventory);
    console.log(JSON.stringify({ references }, null, 2));
    if (references.some(reference => ['missing', 'ambiguous'].includes(reference.status))) process.exitCode = 1;
  }
} catch (error) { console.error(error.message); process.exitCode = 1; }
