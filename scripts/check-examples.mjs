import fs from 'node:fs';
import { validate } from './validate.mjs';
let failed = false;
for (const name of fs.readdirSync('examples')) {
  const result = validate(`examples/${name}`);
  if (result.errors.length) { failed = true; console.error(name, result.errors); }
  else console.log(`PASS ${name}`);
}
if (failed) process.exitCode = 1;
