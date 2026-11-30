# Creating prompts

Start with an outcome that a person will request repeatedly. For a complete package, see the [create-website example](example-create-website.md); use the [format reference](format-reference.md) while authoring. A prompt frames that task; a skill may be better for a reusable agent procedure or domain knowledge. Inspect existing capabilities and select only those needed for the task. A reference is a hint, not a dependency installer or access grant.

Choose a short directory and matching lowercase name. Write a description that says what the task does and when it helps. In the body, state the goal, relevant context, constraints, and what a useful result should contain. Markdown headings such as prerequisites, instructions, expected output, and acceptance criteria are useful but optional.

## Shape the work and result

Choose the amount of structure that helps the task; the following are considerations, not required headings:

| Consideration | Include when useful |
| --- | --- |
| Task and context | The outcome, relevant information, and constraints |
| Approach and decisions | Important stages, dependencies, alternatives, and recovery |
| Communication | Discoveries, decisions, verification, and blockers to share during substantial work |
| Deliverables and presentation | The artifacts or outcomes the user should receive and how to explain them |
| Verification and completion | Appropriate checks, evidence, what counts as done, and how to report a blocker |

A short task may need only the task and result. An analytical task may emphasize evidence and findings; sustained work may also need decisions, communication, recovery, and completion. These patterns can be combined; they are not prompt types or required fields.

For multi-step work, describe observable actions and decisions rather than asking for a private chain-of-thought transcript. Numbered steps, a list, or a focused diagram can clarify a sequence, branch, interaction, or lifecycle. Diagrams describe intent, not an executable workflow; keep instructions understandable when a client cannot render them. An exact skill or MCP reference appearing only in a fenced diagram does not satisfy the body-mention rule.

Define the actual requested outcome as well as the response: describing a deliverable is not a substitute for producing it. Scale progress communication to the task and avoid routine tool narration. When relevant, ask the agent to correct recoverable in-scope failures, distinguish checks actually run from unverified expectations, and preserve usable partial work when blocked.

## Arguments and capabilities

Introduce an argument only where authors need to customize a stable part of the task. Use `{{name}}`, declare the argument, and require a value when rendering. Avoid declaring values that the task does not need. Avoid duplicating long skill procedures, credentials, tool schemas, or example output presented as evidence. Validate the package and run realistic comparisons when an appropriate runtime is available. Report unresolved references and untested behavior.

For every declared skill and MCP server, add an instruction in the body that names the exact reference and says what it should do. Handle unavailable capabilities honestly. Listing a name in frontmatter alone does not request its use, and merely mentioning a name is not necessarily an actionable instruction. Structural validation checks the literal name; review the meaning separately.

## Updating earlier draft prompts

Earlier 0.1 drafts allowed a capability to appear only in frontmatter. For each existing declaration, add a body instruction naming the exact reference and its role, or remove the unused declaration. Names appearing only in fenced examples or link destinations do not satisfy the structural check. Then validate again and review the instruction and unavailable-capability behavior. This remains a draft-breaking change, not a promise that clients invoke references automatically.

Earlier drafts allowed a `compatibility` field and optional arguments controlled by a `required` flag. Move environment prerequisites into the Markdown body, remove `compatibility` and all `required` flags, and supply every remaining declared argument at render time. If an input is not always needed, leave it out of `arguments` and handle it as ordinary task context instead.
