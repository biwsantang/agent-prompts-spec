// Demonstration client: no agent execution, installation, network, or permission grants.
import fs from 'node:fs';
import { validate, render, resolveCapabilities } from '../scripts/validate.mjs';

const [directory, valuesPath, inventoryPath] = process.argv.slice(2);
if (!directory || !valuesPath || !inventoryPath) { console.error('Usage: node integrations/demo-client.mjs <package> <values.json> <inventory.json>'); process.exit(2); }
const checked = validate(directory);
if (checked.status !== 'valid') { console.error(`${checked.status}: ${checked.errors.join('; ')}`); process.exit(1); }
try {
  const values = JSON.parse(fs.readFileSync(valuesPath, 'utf8'));
  if (!values || typeof values !== 'object' || Array.isArray(values)) throw new Error('argument values must be a JSON object');
  const rendered = render(checked.data, checked.body, values);
  const inventory = JSON.parse(fs.readFileSync(inventoryPath, 'utf8'));
  const references = resolveCapabilities(checked.data, inventory);
  if (references.some(item => ['missing', 'ambiguous'].includes(item.status))) { console.error(JSON.stringify({ error: 'unavailable capabilities', references }, null, 2)); process.exit(1); }
  console.log(JSON.stringify({ name: checked.data.name, formatVersion: checked.data.metadata?.['agent-prompts-version'] ?? '0.1', references, rendered }, null, 2));
} catch (error) { console.error(error.message); process.exitCode = 1; }
