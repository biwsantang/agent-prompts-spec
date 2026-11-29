# Compatibility and status

Agent Prompts is an evolving `0.1.0-draft`, not a stable standard. The format version is `0.1`; a prompt author's revision and the conformance suite version are separate. Draft `0.1` text and assets can change. Check the [specification source record](https://biwsantang.github.io/agent-prompts-spec/specification-source.json) and repository revision before comparing results.

| Capability | Evidence and limits |
| --- | --- |
| Validate package structure | The JavaScript reference validator and separately coded Python implementation run the shared cases. The Python implementation is not independently authored or externally reviewed. |
| Render arguments | The JavaScript reference renderer and shared tests implement literal single-pass substitution. |
| Resolve references | The demonstration client matches references against a supplied synthetic inventory; availability and permissions are separate. |
| Run an agent or install capabilities | The demonstration client does neither. |
| Native Codex or Claude package discovery | Not established by current evidence. |
| Markdown rendering | Heading identifiers follow this draft; individual renderers may differ. External URL availability is not checked. |

A valid package is not a safety review, evidence of capability availability, or proof of prompt quality. Review the [client integration guide](client-integration.md) and [external review guide](review.md) for the evidence and open questions.
