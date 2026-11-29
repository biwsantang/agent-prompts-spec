---
name: prompt-creator
description: Create, improve, review, validate, or evaluate a reusable Agent Prompt package. Use for PROMPT.md authoring; use a skill authoring workflow for reusable agent procedures instead.
---

# Create or improve an Agent Prompt

Identify the user's reusable outcome and whether a prompt is useful. A repeated agent procedure may belong in a skill instead. Explain the choice in terms of purpose and ownership: both prompts and skills can contain Markdown instructions, supporting references, and evaluation cases; neither guarantees deterministic execution or orchestration, and evaluation cases are not results. Do not imply that a prompt cannot contain a procedure or supporting scripts: supporting files have no standardized semantics. Clients may discover or explicitly invoke either; do not infer invocation or ownership from the format alone. A skill reference identifies a capability for client resolution; it does not itself invoke or install it. Inspect existing packages and the current [draft specification](references/specification.md) before changing a prompt. Ask only for missing consequential information; use available context for routine choices.

Draft the smallest useful PROMPT.md: a discoverable name and description, task instructions, and only necessary arguments or capabilities. All declared arguments require a supplied value; do not add a `required` flag or a `compatibility` frontmatter field. For every declared skill or MCP server, explicitly name its exact reference in a body instruction explaining when or how to use it. Include an honest unavailable-capability response. References are not installation or authorization. Use optional `examples/` for Markdown-first scenarios, `assets/` for supporting resources, and `evals/` for cases and fixtures when helpful; do not put another `PROMPT.md` in those directories. Label illustrative outcomes and preserve provenance for observed ones. Check capability availability separately from structural validity.

Validate using the project's documented validator where available. For behavioral evaluation, use realistic requests and consistent fixtures, compare a baseline in an isolated context, and record observed outcomes; never claim unrun evaluations. Improve from evidence and report the package, validation, assumptions, unavailable dependencies, and any unverified behavior.
