# Security and trust

Prompt packages, examples, supporting documents, metadata, and argument values are untrusted inputs. Review origin, contents, and permissions before use. Parsing, rendering, or resolving a reference must not execute content, install dependencies, grant access, or fetch referenced capabilities.

Clients must enforce package path containment after symlink resolution, safely parse the YAML envelope, reject unsupported versions, and handle ambiguous or missing capabilities explicitly. Local Markdown links and heading fragments are checked offline; external URL availability is not checked. Clients should document resource limits and apply their own authorization and safety policy before an agent or tool acts.

Structural conformance is not evidence that an instruction is safe or appropriate, that a capability is running, or that a user approved an action. The [specification](https://biwsantang.github.io/agent-prompts-spec/reference/specification/) governs the normative rules; the [integration](client-integration.md) and [conformance](conformance.md) guides explain implementation and testing.
