import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import YAML from 'yaml';
import MarkdownIt from 'markdown-it';
import Ajv2020 from 'ajv/dist/2020.js';

const schema = JSON.parse(fs.readFileSync(new URL('../schemas/prompt.schema.json', import.meta.url)));
const schemaCheck = new Ajv2020({ allErrors: true, strict: false }).compile(schema);
const placeholder = /(?<!\\)\{\{([a-z][a-z0-9]*(?:-[a-z0-9]+)*)\}\}/g;

export function validate(directory) {
  const errors = [];
  let text;
  try {
    const packageRoot = fs.realpathSync(directory);
    const entry = fs.realpathSync(path.join(packageRoot, 'PROMPT.md'));
    if (!entry.startsWith(packageRoot + path.sep)) throw new Error('PROMPT.md outside package root');
    text = new TextDecoder('utf-8', { fatal: true }).decode(fs.readFileSync(entry));
  }
  catch (error) { return { errors: [`PROMPT.md: ${error.message}`] }; }
  const match = /^---\s*\r?\n([\s\S]*?)\r?\n---\s*(?:\r?\n|$)([\s\S]*)$/.exec(text);
  if (!match) return { errors: ['Invalid YAML frontmatter delimiters'] };
  let data;
  try { data = YAML.parse(match[1], { uniqueKeys: true, maxAliasCount: 100 }); }
  catch (error) { return { errors: [`Invalid YAML: ${error.message}`] }; }
  if (!schemaCheck(data)) errors.push(...schemaCheck.errors.map(e => `${e.instancePath || '/'} ${e.message}`));
  if (!data || typeof data !== 'object' || Array.isArray(data)) return { errors };
  if (typeof data.name === 'string' && data.name !== path.basename(path.resolve(directory))) errors.push('name must match package directory');
  if (!match[2].trim()) errors.push('Markdown body must not be empty');
  const names = Array.isArray(data.arguments) ? data.arguments.map(arg => arg?.name).filter(name => typeof name === 'string') : [];
  if (new Set(names).size !== names.length) errors.push('duplicate argument name');
  for (const found of match[2].matchAll(placeholder)) if (!names.includes(found[1])) errors.push(`undeclared argument: ${found[1]}`);
  const root = fs.realpathSync(directory);
  function checkLocal(relative, expectedSkill = false) {
    try {
      const candidate = fs.realpathSync(path.resolve(root, decodeURIComponent(relative.split('#')[0])));
      if (candidate !== root && !candidate.startsWith(root + path.sep)) throw new Error('outside package root');
      if (expectedSkill) {
        const skillFile = fs.realpathSync(path.join(candidate, 'SKILL.md'));
        if (!skillFile.startsWith(root + path.sep) || !fs.statSync(skillFile).isFile()) throw new Error('SKILL.md outside package root or not a file');
      }
    } catch (error) { errors.push(`unsafe or missing local path ${relative}: ${error.message}`); }
  }
  if (Array.isArray(data.skills)) for (const skill of data.skills) if (typeof skill === 'string' && skill.startsWith('./')) checkLocal(skill, true);
  const tokens = new MarkdownIt().parse(match[2], {});
  for (const token of tokens) for (const child of token.children ?? []) {
    const target = child.type === 'link_open' ? child.attrGet('href') : child.type === 'image' ? child.attrGet('src') : null;
    if (target && !/^(?:[a-z][a-z0-9+.-]*:|#|\/\/)/i.test(target)) checkLocal(target);
  }
  return { errors, data, body: match[2] };
}

export function render(data, body, values = {}) {
  const args = new Map((data.arguments ?? []).map(arg => [arg.name, arg]));
  for (const arg of args.values()) if (arg.required && !Object.hasOwn(values, arg.name)) throw new Error(`missing required argument: ${arg.name}`);
  for (const [name, value] of Object.entries(values)) if (!args.has(name) || typeof value !== 'string') throw new Error(`invalid argument value: ${name}`);
  return body.replace(/(\\?)\{\{([a-z][a-z0-9]*(?:-[a-z0-9]+)*)\}\}/g, (_, escape, name) => escape ? `{{${name}}}` : (Object.hasOwn(values, name) ? values[name] : ''));
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const dir = process.argv[2];
  if (!dir) { console.error('Usage: node scripts/validate.mjs <prompt-directory>'); process.exitCode = 2; }
  else { const result = validate(dir); if (result.errors.length) { console.error(result.errors.join('\n')); process.exitCode = 1; } else console.log('Valid prompt package (external references not resolved).'); }
}
