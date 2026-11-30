---
name: create-website
description: Design, implement, and verify a website.
metadata:
  agent-prompts-version: "0.1"
arguments:
  - name: goal
    description: The requested goal.
skills:
  - designkit:design
  - engkit:implement
  - qakit:test
mcp:
  - playwright
---

# Task

Create a website for {{goal}}. Inspect existing context and conventions, establish a design direction, implement the requested behavior, and verify critical journeys. Reuse the existing stack and design conventions when appropriate.

- Invoke the `designkit:design` skill to develop the design direction.
- Invoke the `engkit:implement` skill to implement the website.
- Invoke the `qakit:test` skill to design and run relevant tests.
- Use the `playwright` MCP server to verify the important browser journeys.

Use only capabilities that are available and authorized. If a declared capability is unavailable, report it and decide whether the task can proceed safely with the available evidence.

# Work and result

Communicate meaningful discoveries, decisions, deviations, verification results, and blockers during substantial work. Check the requested behavior and relevant responsive and accessibility requirements. Investigate and correct recoverable in-scope failures; distinguish executed checks from unverified expectations.

Deliver the website and explain important changes, verification evidence, and material limitations. Continue the authorized work until the requested outcome is complete or a genuine blocker prevents further progress; preserve useful partial work and explain what remains.
