# Examples

An **example** demonstrates how the canonical `PROMPT.md` can be used and what result it produces or could produce. It is separate from an **evaluation**, which assesses effectiveness. A prompt does not need examples or evaluations.

| Term | Meaning |
| --- | --- |
| Prompt template | The reusable instructions in the package's root `PROMPT.md`. |
| Argument | A named parameter declared by the prompt. |
| Argument value | A string supplied for a declared argument. |
| Rendered prompt | The template after the declared arguments are substituted. |
| Context | Additional information, files, or circumstances available for the task. |
| Result | The outcome demonstrated or observed in an example. |

See the [complete create-website package](example-create-website.md), including its illustrative scenario, asset, and evaluation case.

## Write an example

A standalone `examples/library-landing.md` can contain optional YAML frontmatter and ordinary Markdown:

````markdown
---
title: Library landing page
kind: illustrative
arguments:
  goal: A welcoming library website with opening hours and events.
---

## Context

The library has no existing website.

## Result

An illustrative landing page with hours and an events link.
````

Use `title` and `kind` when useful. Optional `description`, `arguments`, and `prompt-version` give a reader more context; `prompt-version` identifies the author's prompt revision, not the Agent Prompts format version. Argument keys name declared prompt arguments and values are strings. An example may omit argument values, particularly when demonstrating context; it is then incomplete for rendering. Prompt packages without arguments can demonstrate usage through context and results.

`kind: illustrative` describes an authored demonstration; `kind: observed` describes a curated result from an actual execution. If absent, provenance is **unspecified**. An observed example is not proof of a successful evaluation or verification. Label results and evidence honestly, and identify the prompt revision for observed examples when available.

For a larger example, use `examples/scenario/README.md` with assets alongside it. A single Markdown file and a directory with `README.md` have the same purpose; headings and metadata are recommendations, not mandatory package fields. Relative assets remain within the package. Do not duplicate the canonical prompt body, store a separately maintained rendered prompt, or add a nested `PROMPT.md`.

## Inspect examples

After `npm ci`, run `node scripts/agent-prompts.mjs examples <package-directory>`. The reference command discovers direct Markdown files in `examples/` and direct child directories containing `README.md`, in deterministic path order. It skips hidden entries, the `assets` directory, and symlink entries, and limits each inspected example to 1 MiB. It reports metadata, source Markdown, missing and unknown arguments, and revision information. It dynamically renders the canonical prompt only when all declared values are present and valid. If a demonstrated `prompt-version` differs from the current author's `metadata.version`, the output labels the difference; the rendered text always uses the current template.

Malformed conventional metadata or unknown argument names are example diagnostics, not additional package conformance requirements. The command exits 1 when an inspected example has errors; missing values alone are reported as incomplete and do not cause an error. Existing examples without frontmatter remain readable with unspecified provenance. This optional inspection does not assess the truth of a result, capability availability, or prompt quality.

## Prompt gallery

The gallery below links to pages generated from the repository's actual `examples/*/PROMPT.md` files. Each is a separate package; its optional nested `examples/` directory contains demonstrations, not additional prompt packages. Names and capabilities are illustrative: a reference is not proof that a skill or server is installed or available. Run `npm run check` to validate the repository's examples.
