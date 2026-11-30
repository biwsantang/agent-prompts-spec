import fs from 'node:fs';
import path from 'node:path';
import YAML from 'yaml';
import { render } from './validate.mjs';

// Example metadata is an optional convention, not a condition of package validity.
export function inspectExamples(directory, data, body) {
  const root = fs.realpathSync(directory);
  const examples = path.join(root, 'examples');
  if (!fs.existsSync(examples)) return [];
  const resolvedFolder = fs.realpathSync(examples);
  if (!resolvedFolder.startsWith(root + path.sep) || !fs.statSync(examples).isDirectory()) throw new Error('examples must be a directory inside the package');
  const declared = new Set((data.arguments ?? []).map(item => item.name));
  const candidates = [];
  for (const entry of fs.readdirSync(examples, { withFileTypes: true })) {
    if (entry.name.startsWith('.') || entry.name === 'assets' || entry.isSymbolicLink()) continue;
    const candidate = path.join(examples, entry.name);
    if (entry.isFile() && /\.md$/i.test(entry.name)) candidates.push(candidate);
    else if (entry.isDirectory()) {
      const readme = path.join(candidate, 'README.md');
      try { if (fs.lstatSync(readme).isFile()) candidates.push(readme); }
      catch (error) { if (error.code !== 'ENOENT') throw error; }
    }
  }
  return candidates.sort().map(file => {
    const relative = path.relative(root, file).split(path.sep).join('/');
    const errors = [];
    let metadata = {};
    let markdown = '';
    try {
      const resolved = fs.realpathSync(file);
      if (!resolved.startsWith(root + path.sep) || fs.statSync(file).size > 1_048_576) throw new Error('outside package or exceeds 1 MiB');
      markdown = new TextDecoder('utf-8', { fatal: true }).decode(fs.readFileSync(file));
      if (/^---\s*\r?\n/.test(markdown)) {
        const match = /^---\s*\r?\n([\s\S]*?)\r?\n---\s*(?:\r?\n|$)([\s\S]*)$/.exec(markdown);
        if (!match) throw new Error('example frontmatter is missing a closing delimiter');
        const parsed = YAML.parseDocument(match[1], { uniqueKeys: true, version: '1.2', schema: 'core' });
        if (parsed.errors.length || parsed.warnings.length) throw parsed.errors[0] ?? parsed.warnings[0];
        const parsedMetadata = parsed.toJS({ maxAliasCount: 100 });
        if (!parsedMetadata || typeof parsedMetadata !== 'object' || Array.isArray(parsedMetadata)) throw new Error('example frontmatter must be a mapping');
        metadata = parsedMetadata;
        markdown = match[2];
      }
    } catch (error) { errors.push(`${relative}: ${error.message}`); }
    for (const field of ['title', 'description', 'kind', 'prompt-version']) {
      if (Object.hasOwn(metadata, field) && (typeof metadata[field] !== 'string' || !metadata[field].trim())) errors.push(`${relative}: ${field} must be a nonempty string`);
    }
    if (metadata.kind !== undefined && !['illustrative', 'observed'].includes(metadata.kind)) errors.push(`${relative}: kind must be illustrative or observed`);
    const supplied = Object.hasOwn(metadata, 'arguments') ? metadata.arguments : {};
    if (!supplied || typeof supplied !== 'object' || Array.isArray(supplied)) errors.push(`${relative}: arguments must be a mapping of strings`);
    else for (const [key, value] of Object.entries(supplied)) {
      if (!declared.has(key)) errors.push(`${relative}: undeclared example argument: ${key}`);
      if (typeof value !== 'string') errors.push(`${relative}: argument ${key} must be a string`);
    }
    const values = supplied && typeof supplied === 'object' && !Array.isArray(supplied) ? supplied : {};
    const missingArguments = [...declared].filter(name => !Object.hasOwn(values, name));
    const complete = errors.length === 0 && missingArguments.length === 0;
    const promptVersion = typeof metadata['prompt-version'] === 'string' ? metadata['prompt-version'] : null;
    const currentVersion = typeof data.metadata?.version === 'string' ? data.metadata.version : null;
    const revisionStatus = !promptVersion ? 'unspecified' : !currentVersion ? 'unknown' : promptVersion === currentVersion ? 'match' : 'different';
    const fallbackTitle = path.dirname(file) === examples ? path.basename(file, path.extname(file)) : path.basename(path.dirname(file));
    return {
      path: relative, title: typeof metadata.title === 'string' && metadata.title.trim() ? metadata.title : fallbackTitle,
      description: typeof metadata.description === 'string' ? metadata.description : null,
      kind: ['illustrative', 'observed'].includes(metadata.kind) ? metadata.kind : 'unspecified',
      promptVersion, currentPromptVersion: currentVersion, revisionStatus,
      arguments: values, markdown, errors, missingArguments, complete,
      renderedPrompt: complete ? render(data, body, values) : null,
    };
  });
}
