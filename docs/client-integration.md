# Client integration

A client selects its own discovery roots and conflict policy. For each discovered package, parse YAML without executing custom tags, reject duplicate keys, validate the schema and package rules, then treat metadata and body text as untrusted. The schema alone does not establish conformance. Load optional supporting material only when the task needs it.

Before rendering, check that every recognized placeholder is declared and every required argument is supplied. Replace arguments once as literal text, preserving escaped placeholders; do not recursively expand inserted values. The reference implementation exports `render` in `scripts/validate.mjs` and its tests demonstrate these edge cases.

Treat missing `metadata.agent-prompts-version` as `0.1`; reject an unsupported declared version before rendering. Resolve skill and MCP references against an explicit client inventory using exact kind and string matches, deduplicating candidate identities. A reference can be structurally valid while missing or ambiguous at runtime. Report this distinction and decide with the user whether a reduced workflow is useful. Never install, fetch, invoke, or grant permissions merely because a prompt lists a name.

Agent Plugins standardizes skill and MCP components, not Agent Prompts. A client may define discovery in its own controlled reverse-domain extension namespace without adding unsupported fields to the portable manifest. Existing Claude and Codex plugin repositories and external repositories similarly require client-specific integration. This draft has not established automatic discovery or support in either client.

For example, given a `skills` entry `designkit:design`, an inventory with no exact skill match produces `missing`; one distinct candidate identity produces `resolved`; two distinct identities produce `ambiguous`. Repeated records for the same identity count once. Matching ignores candidates of another kind and does not reinterpret a reference as a remote URL or auto-install instruction. Local `./` skill paths are validated within the package; `./` in an MCP name is an opaque inventory key.
