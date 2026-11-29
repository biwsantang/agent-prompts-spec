# Manual rendered-prompt client workflow — 2026-11-29

A disposable `explain-concept` package declared a required `topic` argument. The reference CLI validated it and rendered `message queues` into its body. The same rendered text was supplied to fresh Codex and Claude CLI sessions. Codex CLI 0.172.0 was requested with `gpt-6.2-sol` in read-only mode; Claude Code 2.1.197 was requested with `sonnet` and no tools. Both processes exited successfully and produced explanations of message queues beginning with an intuitive coffee-shop example.

This checks one synthetic manual text handoff. It does not show that either client discovers `PROMPT.md`, parses frontmatter, renders arguments, resolves declared capabilities, or executes the format natively. The clients did not run the prompt package directly. The Codex process also reported unrelated local plugin/MCP startup warnings; they did not prevent the text response. No baseline or reliability comparison was performed.
