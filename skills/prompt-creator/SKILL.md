---
name: prompt-creator
description: Create, improve, review, validate, or evaluate a reusable Agent Prompt package. Use for PROMPT.md authoring; use a skill authoring workflow for reusable agent procedures instead.
---

# Create or improve an Agent Prompt

Identify the user's reusable outcome and whether a prompt is useful. A repeated agent procedure may belong in a skill instead. Inspect existing packages and the current [draft specification](references/specification.md) before changing a prompt. Ask only for missing consequential information; use available context for routine choices.

Draft the smallest useful PROMPT.md: a discoverable name and description, task instructions, and only necessary arguments or capabilities. Skills and MCP references are hints, not installation or authorization. Keep examples distinct from actual results and check availability separately from structural validity. Add supporting files and evaluation cases when they improve the task.

Validate using the project's documented validator where available. For behavioral evaluation, use realistic requests and consistent fixtures, compare a baseline in an isolated context, and record observed outcomes; never claim unrun evaluations. Improve from evidence and report the package, validation, assumptions, unavailable dependencies, and any unverified behavior.
