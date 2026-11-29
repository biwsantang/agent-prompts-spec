# Arguments and templates

The `arguments` list is optional. When present, **every declared argument requires a supplied string value** before rendering, even if a placeholder is not used in the body. There is no per-argument `required` field. Names begin with a lowercase letter and contain lowercase letters, digits, and single hyphens. Unknown names and non-string values are rejected.

```yaml
arguments:
  - name: topic
    description: Concept to explain.
  - name: audience
    description: Audience for the explanation.
```

For a body such as `Explain {{topic}} for {{audience}}.`, supply both values, for example `{"topic":"queues","audience":"new developers"}`. A missing value stops rendering. An explicitly supplied empty string is allowed; it is different from a missing value.

To show a recognized placeholder literally, put a backslash immediately before it: `\{{topic}}` renders as `{{topic}}`. Inserted values are literal and are not expanded a second time or executed as code.

The format version is not an argument or the author's `metadata.version`. Optionally declare `metadata.agent-prompts-version: "0.1"`; omission means `0.1`. Clients must stop for unsupported versions. See the quickstart for a complete rendering command.

Earlier drafts used `required: true` or `required: false`. Remove those properties: they are no longer accepted. If a value is genuinely optional for a task, keep it as ordinary context rather than declaring it as a template argument. Environmental prerequisites belong in the Markdown body; `compatibility` is no longer a frontmatter field.
