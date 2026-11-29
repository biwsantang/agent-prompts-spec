# Changelog

## 0.1.0-draft — unreleased

Initial draft specification, schema, reference validator, examples, creator skill and documentation site. The draft now defines format-version dispatch and inventory resolution, with a shared conformance suite and an independently coded Python implementation.

- Draft 0.1 now requires an explicit body instruction naming each declared skill or MCP server. This is a breaking change for earlier drafts; update their body text or remove unused declarations. Structural checks verify the literal mention, not instruction quality.

- Draft 0.1 no longer accepts the `compatibility` field or per-argument `required` flags. Every declared argument now requires a supplied string, including arguments omitted from the body. This is a breaking draft change.
