# Packaging and sharing

Only `PROMPT.md` is required. Name its directory to match the `name` field. You may include examples, assets, reference documents, or evaluation cases when they help readers; their behavior is not standardized merely because they exist. Keep local Markdown links and local skill paths inside the package, including after symlink resolution, and validate before sharing.

A prompt-only repository is valid. Existing Claude or Codex plugin repositories may keep prompt packages alongside skills, subject to each client's discovery rules. Portable Agent Plugins does not standardize prompt components: a client integration may define its own controlled reverse-domain extension, but adding `prompts` to a native manifest does not establish compatibility.

Before using a shared package, inspect its contents as untrusted material, verify the provenance and license, and review any requested capabilities. Declared skill and MCP names do not fetch or install anything. Do not include credentials or server configuration in prompt metadata.
