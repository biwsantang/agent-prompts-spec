# Client integration

This guide describes one way to implement the contract. Discovery locations and user-facing policy belong to the client; there is no claim of native Codex or Claude prompt discovery.

## Processing sequence

1. Discover or accept a package directory. Resolve the entry and local references within that package root.
2. Safely parse the UTF-8 YAML 1.2 core frontmatter. Reject duplicate keys, unresolved aliases/tags, non-string mapping keys, and invalid envelopes; do not execute content.
3. Read `metadata.agent-prompts-version`. Omission means `0.1`; reject malformed values, and report a well-formed unsupported version **before** applying a 0.1-specific schema.
4. Apply the selected version's schema and package rules, including parent directory/name, body, arguments, visible capability mentions, local links, and the single-entry rule for supporting folders. Stop discovery at the identified package; its `examples/`, `assets/`, and `evals/` are not separate packages. The literal-name check cannot establish whether an instruction is meaningful; that needs separate review. Preserve unrecognized string metadata as data.
5. Validate supplied argument names and string values; require every declared argument and render once. Never execute substituted text as code.
6. Resolve non-local skills and MCP references against the client's configured inventory. Report missing and ambiguous matches separately from structural validation. A client decides whether to continue, stop, or ask the user.
7. Apply user authorization and client security controls before any actual tool action. Parsing, declaring, or resolving a reference never grants permission or triggers installation.

```text
package → safe envelope → version dispatch → schema + package checks
        → arguments + rendering → inventory resolution → client policy
```

## Run the demonstration client

From the repository root after `npm ci`, create input files:

```sh
printf '%s\n' '{"goal":"a neighborhood library"}' > /tmp/prompt-values.json
cat > /tmp/prompt-inventory.json <<'JSON'
[
  {"kind":"skill","reference":"designkit:design","identity":"design-v1"},
  {"kind":"skill","reference":"engkit:implement","identity":"implement-v1"},
  {"kind":"skill","reference":"qakit:test","identity":"test-v1"},
  {"kind":"mcp","reference":"playwright","identity":"browser-v1"}
]
JSON
node integrations/demo-client.mjs examples/create-website /tmp/prompt-values.json /tmp/prompt-inventory.json
```

The client emits JSON with the format version, resolved identities, and rendered text. Remove an inventory entry to observe a missing-capability failure. Add another entry with the same reference and a different identity to observe ambiguity; a repeated row with the same identity is not ambiguous. This sample only parses and prepares text: it does not launch an agent, check server health, fetch, install, connect, or authorize anything.

The standalone CLI offers `validate`, `read`, `render`, `resolve`, and optional `examples` inspection; run it without arguments for usage. `resolve` reports local paths separately, and returns a nonzero exit when a capability is missing or ambiguous. See the shared conformance suite for the expected validation, rendering, and resolution cases. Real clients must supply their own discovery, authorization, and runtime controls.

Agent Plugins does not standardize prompt components. Client-specific integrations may use a controlled reverse-domain extension namespace; do not add an unsupported field to a portable manifest. Repository-qualified strings remain opaque inventory keys rather than universal locators.

## Version-dispatch example

If frontmatter declares `metadata.agent-prompts-version: "0.2"`, a 0.1-only client reports `unsupported-version` before checking 0.1-specific required fields or rejecting fields introduced by 0.2. A malformed declaration such as `"0.1.0"` is invalid. A document with no declaration uses 0.1. The shared suite includes all three cases and a future-version document with fields that 0.1 does not recognize.

## Reference CLI contract

| Command | Output | Failure behavior |
| --- | --- | --- |
| `validate <package>` | Success message after structural validation. | Exit 1 for invalid or unsupported packages; a version error identifies `unsupported`. |
| `read <package>` | Parsed frontmatter as JSON; omitted version metadata remains omitted. | Exit 1 if the package is not valid. |
| `render <package> [--args values.json]` | Rendered Markdown on stdout. | Exit 1 for missing declared arguments, unknown arguments, or non-string values or an invalid package. |
| `examples <package>` | JSON example metadata, diagnostics, and rendered prompt only when values are complete. | Exit 1 for invalid package or example metadata; incomplete values are reported without failing. |
| `resolve <package> --inventory inventory.json` | JSON references and statuses; package-local skills report `local`. | Exit 1 for malformed inventory, missing or ambiguous references, or an invalid package. |

Use `node scripts/agent-prompts.mjs` before each command. Missing or invalid command-line syntax exits 2; input-file and JSON errors exit 1. Output and diagnostics do not assert that a capability is running or that a subsequent action is authorized.
