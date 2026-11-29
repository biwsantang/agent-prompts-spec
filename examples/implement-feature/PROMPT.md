---
name: implement-feature
description: Implement and verify a scoped feature.
arguments:
  - name: feature
    description: The requested feature.
    required: true
skills:
  - engkit:implement
  - ./skills/checks
---

# Task

Implement {{feature}} in the selected repository. Inspect existing behavior and verify the result.

- Invoke the `engkit:implement` skill to implement the feature.
- Invoke the `./skills/checks` skill to select and run appropriate verification.

Use only capabilities that are available and authorized. If a declared capability is unavailable, report it and decide whether the task can proceed safely with the available evidence.
