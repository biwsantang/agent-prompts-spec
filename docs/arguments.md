# Arguments

Declare argument names and descriptions in frontmatter, and use `{{name}}` in the body. A missing required argument, unknown supplied argument, or non-string supplied value prevents rendering; a missing optional argument becomes empty text. Prefix a placeholder with a backslash to show it literally. Substitution is single-pass and does not execute code. See the specification for exact rules.


The format version is not an argument or the author's `metadata.version`. Optionally declare `metadata.agent-prompts-version: "0.1"`; omitting it means `0.1`. Clients must stop for unsupported versions.
