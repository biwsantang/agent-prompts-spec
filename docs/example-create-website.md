# Complete example: create a website

This package illustrates how one reusable prompt can be accompanied by a response, output artifact, and evaluation fixture. The example capability names are illustrative, and their declaration does not establish that they are installed or authorized.

```text
create-website/
├── PROMPT.md
├── examples/library-landing.md
├── assets/library-landing.html
└── evals/
    ├── evals.json
    └── files/library-brief.md
```

The user supplies the required `goal` string. The body requests specific roles for the listed skills and MCP server, and asks the agent to report unavailable capabilities. The demo client validates, renders, and resolves a supplied inventory; it does not run an agent.

The response below comes from one local run with an existing draft page and additional fixture constraints. Its artifact is retained in the package; the original temporary file link was changed to a package-relative link. The [run notes](https://github.com/biwsantang/agent-prompts-spec/blob/main/authoring/results/prompt-creator/2026-11-30-authoring-guidance.md) describe the conditions and verification limits. The evaluation case and its input brief are a plan, not an observed result.

## Source prompt

The source below is generated from the actual package at build time.
