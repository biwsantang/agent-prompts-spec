---
name: create-website
description: Design, implement, and verify a website.
metadata:
  agent-prompts-version: "0.1"
arguments:
  - name: goal
    description: The requested goal.
    required: true
skills:
  - designkit:design
  - engkit:implement
  - qakit:test
mcp:
  - playwright
---

# Task

Create a website for {{goal}}. Inspect existing conventions, implement the requested behavior, and verify critical journeys.

- Invoke the `designkit:design` skill to develop the design direction.
- Invoke the `engkit:implement` skill to implement the website.
- Invoke the `qakit:test` skill to design and run relevant tests.
- Use the `playwright` MCP server to verify the important browser journeys.

Use only capabilities that are available and authorized. If a declared capability is unavailable, report it and decide whether the task can proceed safely with the available evidence.
