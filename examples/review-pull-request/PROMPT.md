---
name: review-pull-request
description: Review a pull request for correctness and regression risks.
skills:
  - engkit:review
  - github:example-org/shared-skills/review
mcp:
  - github
---

# Task

Review the requested change for actionable correctness, regression, and verification concerns. Prioritize findings by severity, explain affected behavior, cite relevant evidence, and identify material verification gaps.

- Invoke the `engkit:review` skill to review the requested change for actionable findings.
- Invoke the `github:example-org/shared-skills/review` skill to apply the external review skill if it is configured and available.
- Use the `github` MCP server to retrieve the requested change and review context.

Use only capabilities that are available and authorized. If a declared capability is unavailable, report it and decide whether the task can proceed safely with the available evidence.
