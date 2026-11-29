# Troubleshooting

Run `node scripts/agent-prompts.mjs validate <package-directory>` from a checkout after installing dependencies. A validation failure stops `read`, `render`, and the demonstration client from treating the package as valid.

| Symptom | Cause | Fix |
| --- | --- | --- |
| `name must match package directory` | The frontmatter name and folder differ. | Rename the directory or update `name` to match. |
| `missing required argument` | A declared value was not supplied. | Supply every declared argument as a string in the values JSON. Empty strings are permitted. |
| `invalid argument value` | An unknown name or non-string value was supplied. | Remove unknown keys and supply strings for all declared names. |
| `body does not name` a skill or MCP reference | The exact declared name is missing from visible inline body text. | Add an instruction naming its exact reference and role; review meaning separately. |
| `unsafe or missing local path` | A Markdown link or local skill path is missing or escapes the package. | Resolve the path relative to the referring file, keep it inside the package, and rerun validation. |
| `missing Markdown heading anchor` | A local Markdown fragment does not match the draft heading algorithm. | Compare the target heading and Unicode characters with the specification; other renderers can differ. |
| `missing` or `ambiguous` reference | A supplied client inventory has zero or multiple matching identities. | Inspect inventory and availability; do not silently choose a replacement. |
| `unsupported-version` | The package declares a format version this client does not implement. | Use a client that supports it; do not treat it as `0.1`. |

External URLs and fragments in non-Markdown files are not checked. See the [client integration guide](client-integration.md) for commands and exit behavior. Avoid sharing credentials or private inputs when reporting a problem.
