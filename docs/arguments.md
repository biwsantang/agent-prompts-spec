# Arguments and templates

Declare an argument in frontmatter and place `{{name}}` in the Markdown body. Names begin with a lowercase letter and contain lowercase letters, digits, and single hyphens. A missing required argument stops rendering; a missing optional argument becomes empty text. Unknown names and non-string values are rejected.

```yaml
arguments:
  - name: topic
    description: Concept to explain.
    required: true
  - name: audience
    description: Optional audience.
```

For a body such as `Explain {{topic}} for {{audience}}.`, values `{"topic":"queues"}` produce `Explain queues for .`. Design optional wording so an empty value remains useful. To show a recognized placeholder literally, put a backslash immediately before it: `\{{topic}}` renders as `{{topic}}`. Inserted values are literal and are not expanded a second time or executed as code.

The format version is not an argument or the author's `metadata.version`. Optionally declare `metadata.agent-prompts-version: "0.1"`; omission means `0.1`. Clients must stop for unsupported versions. See the quickstart for a complete rendering command.
