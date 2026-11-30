import fs from 'node:fs';
import { validate } from './validate.mjs';
import { inspectExamples } from './examples.mjs';
let failed = false;
for (const name of fs.readdirSync('examples')) {
  const result = validate(`examples/${name}`);
  if (result.errors.length) { failed = true; console.error(name, result.errors); continue; }
  const errors = inspectExamples(`examples/${name}`, result.data, result.body).flatMap(example => example.errors);
  if (errors.length) { failed = true; console.error(name, errors); }
  else console.log(`PASS ${name}`);
}
if (failed) process.exitCode = 1;
