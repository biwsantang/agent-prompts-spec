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
