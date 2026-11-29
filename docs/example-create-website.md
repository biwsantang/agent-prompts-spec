# Complete example: create a website

This package illustrates how one reusable prompt can be accompanied by a scenario, visual asset, and evaluation fixture. The example capability names are illustrative, and their declaration does not establish that they are installed or authorized.

```text
create-website/
├── PROMPT.md
├── examples/library-landing.md
├── assets/library-layout.svg
└── evals/
    ├── evals.json
    └── files/library-brief.md
```

The user supplies the required `goal` string. The body requests specific roles for the listed skills and MCP server, and asks the agent to report unavailable capabilities. The demo client validates, renders, and resolves a supplied inventory; it does not run an agent.

The [library scenario](https://github.com/biwsantang/agent-prompts-spec/blob/main/examples/create-website/examples/library-landing.md) and [wireframe](https://github.com/biwsantang/agent-prompts-spec/blob/main/examples/create-website/assets/library-layout.svg) are illustrative, not a recorded execution. The [evaluation case](https://github.com/biwsantang/agent-prompts-spec/blob/main/examples/create-website/evals/evals.json) and its [input brief](https://github.com/biwsantang/agent-prompts-spec/blob/main/examples/create-website/evals/files/library-brief.md) are a plan, not an observed result.

## Source prompt

The source below is generated from the actual package at build time.
