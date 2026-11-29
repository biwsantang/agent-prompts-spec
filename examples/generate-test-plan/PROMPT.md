---
name: generate-test-plan
description: Create a risk-focused test plan for a change.
arguments:
  - name: change
    description: The requested change.
    required: true
skills:
  - qakit:design-tests
---

# Task

Create a test plan for {{change}}. Include expected behavior, failure cases, and relevant regressions.

- Invoke the `qakit:design-tests` skill to design the test plan and its coverage.

Use only capabilities that are available and authorized. If a declared capability is unavailable, report it and decide whether the task can proceed safely with the available evidence.
