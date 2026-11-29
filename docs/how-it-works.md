# How it works

Agent Prompts separates a reusable task request from the client that uses it. An author creates a package; a client validates and prepares the request; the client and agent decide what can actually run.

```text
PROMPT.md → validate → supply arguments → render → resolve capabilities → client policy → agent
```

| Stage | Input and output | Failure or boundary |
| --- | --- | --- |
| Author | Write `PROMPT.md` and optional supporting files. | The directory name and `name` must match. |
| Validate | Check format, local paths, and literal capability mentions. | Invalid packages and unsupported format versions stop processing. |
| Render | Supply every declared argument as a string; substitute once. | Missing, unknown, or non-string values fail. Substituted text is not executed as code. |
| Resolve | Match declared skills and MCP references against a client inventory. | Missing and ambiguous capabilities are reported; a reference does not install or authorize anything. |
| Use | A client applies its own availability, authorization, and invocation policy. | The reference demonstration client only prepares text and reports resolution; it does not run an agent. |

Start with the [quickstart](quickstart.md) to create and render a package. The [client integration guide](client-integration.md) shows a complete inventory and demonstration-client command. For the exact contract, use the [specification](https://biwsantang.github.io/agent-prompts-spec/reference/specification/).
