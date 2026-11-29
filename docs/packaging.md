# Packaging and sharing

Only `PROMPT.md` is required. Supporting examples, assets, and evaluation cases may be included. Keep local references inside the package and review untrusted content. A prompt-only repository is valid; an existing plugin repository can store prompts, but client discovery is not standardized.


Existing Claude or Codex plugin repositories may keep prompts alongside skills, subject to each client's discovery rules. For portable Agent Plugins, prompts are not a standardized manifest component; use only a client-owned reverse-domain extension when an integration defines one. Do not add `prompts` to a native manifest and assume clients support it.
