# Agent Prompts

**Reusable prompts. Composable capabilities. Portable across agents.**

Agent Prompts is a draft, vendor-independent format for sharing user task prompts as Markdown. It complements Agent Skills, Agent Plugins and MCP without depending on a marketplace or claiming their endorsement. This is an early design, not a stable standard.

- [Specification](SPECIFICATION.md), [schema](schemas/prompt.schema.json), and [shared conformance suite](conformance/README.md)
- [Quickstart](docs/quickstart.md), [integration](docs/client-integration.md), and [examples](examples/)
- [Prompt creator skill](skills/prompt-creator/SKILL.md) and [behavioral evaluation](authoring/evals/prompt-creator/README.md)

[Documentation and external review guide](https://biwsantang.github.io/agent-prompts-spec/) · [Discuss the draft](https://github.com/biwsantang/agent-prompts-spec/issues)

## Development

Requires Node.js 22.12 or newer and `uv` for the independent Python conformance run. Run `npm ci`, `npm run check`, and `npm run build`; `uv` supplies Python 3.13 and pinned parser dependencies. Run `npm run dev` for local documentation. Validate a package with `node scripts/agent-prompts.mjs validate examples/explain-concept`; use `read`, `render`, and `resolve` for other reference operations, or `examples examples/create-website` to inspect optional demonstrations. The validator checks structure and contained local references, not external capabilities or quality. See [contributing](CONTRIBUTING.md). To check the built site, serve it at its configured base path and run `SITE_TEST_URL=<site-url> CHROME_PATH=<chrome-executable> npm run check:site`.

## Status and licensing

Version 0.1.0-draft. Licensed under [Apache-2.0](LICENSE).

## Deployment

The manually triggered GitHub Pages workflow builds the site and deploys `website/dist`. GitHub Pages is configured to use this workflow; trigger it manually after reviewing the revision. Set `SITE_URL` and `BASE_PATH` for another static host.
