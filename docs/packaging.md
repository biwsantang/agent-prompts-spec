# Packaging and sharing

Only `PROMPT.md` is required. Name its directory to match the `name` field. Supporting folders are optional and their internal formats are flexible:

```text
create-website/
├── PROMPT.md                   # authoritative reusable instructions
├── examples/                   # concrete applications and outcomes
├── assets/                     # reusable supporting files and visuals
└── evals/                      # evaluation cases and optional inputs
```

Use Markdown for a simple [example](examples.md); a larger scenario can have its own directory with a `README.md`, files, and artifacts. Keep the response in ordinary Markdown; record run details separately when useful and do not present an invented response as observed. Keep raw session history outside the package. When a use case needs a different reusable task or capability composition, consider promoting it to a sibling package.

Do not put a second `PROMPT.md` (in any letter case) anywhere in these supporting directories, including through symlinks. Consumers stop package discovery at the parent and do not interpret supporting materials as separate prompts. Local links and images in any supporting Markdown file resolve relative to that file, not to `PROMPT.md`. Fragments targeting Markdown must match the target document's heading identifiers; see the specification for the deterministic algorithm. Fragments in non-Markdown assets and external URL availability are outside validation. Local targets and skill paths must stay inside the package after symlink resolution; directory symlinks inspected by the validator must stay inside too. Git administrative entries are excluded. Validate before sharing.

A prompt-only repository is valid. Existing Claude or Codex plugin repositories may keep prompt packages alongside skills, subject to each client's discovery rules. Portable Agent Plugins does not standardize prompt components: a client integration may define its own controlled reverse-domain extension, but adding `prompts` to a native manifest does not establish compatibility.

Before using a shared package, inspect its contents as untrusted material, verify the provenance and license, and review any requested capabilities. Declared skill and MCP names do not fetch or install anything. Do not include credentials or server configuration in prompt metadata.
