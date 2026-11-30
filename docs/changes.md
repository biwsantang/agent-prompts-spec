# Changes and migration

The current specification is a draft: `0.1` is a format identifier, not a stable release guarantee. The [repository changelog](https://github.com/biwsantang/agent-prompts-spec/blob/main/CHANGELOG.md) records draft changes; inspect the exact revision when comparing results.

| Earlier draft | Current author action |
| --- | --- |
| Capability declared only in frontmatter | Add a body instruction naming each exact skill or MCP reference and its role, or remove the declaration. |
| `compatibility` field | Move environmental needs into the body. |
| Argument `required` flag | Remove the flag and supply every declared argument when rendering. |
| Nested `PROMPT.md` in supporting folders | Move the independent prompt to its own package or rename the supporting document. |
| Missing local links or Markdown heading fragments | Fix the target and check the draft's heading algorithm. |
| Heading identifiers that removed combining marks | Preserve the actual combining marks in the fragment; no Unicode normalization is implied. |
| Example `kind` or revision metadata and inspector output | Remove reliance on those example-inspector fields; use response Markdown and argument values. Keep run evidence separately when needed. Existing example metadata does not affect package validity. |

Revalidate and render after migration, then review capability instructions and unverified behavior. A future stable specification, schema, and suite should have immutable versioned releases; current draft endpoints may change. The [published specification source record](https://biwsantang.github.io/agent-prompts-spec/specification-source.json) contains the source revision, hash, dirty state, and draft status.
