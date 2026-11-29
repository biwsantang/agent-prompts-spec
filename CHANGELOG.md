# Changelog

## 0.1.0-draft — unreleased

Initial draft specification, schema, reference validator, examples, creator skill and documentation site. The draft now defines format-version dispatch and inventory resolution, with a shared conformance suite and an independently coded Python implementation.

- Draft 0.1 now requires an explicit body instruction naming each declared skill or MCP server. This is a breaking change for earlier drafts; update their body text or remove unused declarations. Structural checks verify the literal mention, not instruction quality.

- Draft 0.1 no longer accepts the `compatibility` field or per-argument `required` flags. Every declared argument now requires a supplied string, including arguments omitted from the body. This is a breaking draft change.

- Draft 0.1 now forbids nested `PROMPT.md` entries, irrespective of case, inside `examples/`, `assets/`, and `evals/`, and stops discovery within those folders. This is a breaking draft change. The folders remain optional and their internal formats remain flexible.

- Clarify package-relative Markdown link resolution and check supporting Markdown in both validators. Previously accepted packages with broken or escaping supporting links can now fail validation.
