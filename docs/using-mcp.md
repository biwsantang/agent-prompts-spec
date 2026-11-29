# Using MCP

A prompt can declare a client-configured server name:

```yaml
mcp:
  - documentation
```

A client inventory record might be `{"kind":"mcp","reference":"documentation","identity":"docs-server-v1"}`. An exact unique match reports `resolved`; an empty inventory reports `missing`, and two different matching identities report `ambiguous`. This result concerns a configured identity, not server health, permissions, or a successful tool call.

Keep endpoint configuration, authentication, credentials, and tool schemas in the client or MCP configuration, not `PROMPT.md`. A declaration does not install, connect, execute, or authorize a server. Report an unavailable server; proceed with an appropriate reduced workflow only when it can still satisfy the task, otherwise stop or ask the user.
