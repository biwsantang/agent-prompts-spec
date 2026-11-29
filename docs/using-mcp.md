# Using MCP

A prompt can declare a client-configured server name, but must also name it in an explicit body instruction:

```markdown
---
name: summarize-docs
description: Summarize documentation with sources.
mcp:
  - documentation
---

Use the `documentation` MCP server to retrieve the requested material.
If it is unavailable, report that and work from any supplied material.
```

A client inventory record might be `{"kind":"mcp","reference":"documentation","identity":"docs-server-v1"}`. An exact unique match reports `resolved`; an empty inventory reports `missing`, and two different matching identities report `ambiguous`. This result concerns a configured identity, not server health, permissions, or a successful tool call.

Keep endpoint configuration, authentication, credentials, and tool schemas in the client or MCP configuration, not `PROMPT.md`. A declaration does not install, connect, execute, or authorize a server. Report an unavailable server; proceed with an appropriate reduced workflow only when it can still satisfy the task, otherwise stop or ask the user.

The exact server reference must appear in Markdown inline text or inline code. A structural validator checks the name, but a person or agent must assess whether the body actually instructs a useful action. The client still decides how to invoke the server and enforces authorization.
