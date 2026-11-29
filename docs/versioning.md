# Format versions and evolution

A prompt's **format version** is separate from the author's `metadata.version`. A minimal package has no version field and always uses format `0.1`. To state it explicitly:

```yaml
metadata:
  agent-prompts-version: "0.1"
  version: "2.3.0"
```

Both values are strings. The first is reserved for the format; the second is an author-defined prompt revision. Clients must report an unsupported format version and stop rather than treating it as `0.1`. Malformed version declarations are invalid packages. A future format revision will use a new `major.minor` identifier and specify its own migration and default behavior. Unknown top-level fields remain invalid in `0.1`; unrecognized string metadata is retained as data.

The document is still a draft: its format identifier does not yet promise stability. A future published specification and its schema and test suite should be versioned together.
