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

See the [complete create-website package](example-create-website.md), including a real response and its output artifact.

## Write an example

Give each example a descriptive filename so a package can show multiple responses. For a prompt with arguments, provide the example values in optional frontmatter and put the response itself in the Markdown body. This excerpt is from a local explanation pilot:

````markdown
---
arguments:
  topic: message queues
---

Imagine ordering coffee at a busy café. The cashier adds your order to a line
of tickets. The barista takes a ticket when they’re ready to make the next
drink.
````

The body can contain headings, lists, code, images, or links when they are part of the response; do not require a particular response pattern or add a simulated workflow. An example of an observed response should come from a real run. Do not present an invented response as observed. The response is one result, not a guarantee of future behavior or proof that an evaluation passed. Record run details and prompt revision separately when useful.

Example frontmatter may include `title`, `description`, and `arguments`. Argument keys name declared prompt arguments and values are strings. Without all declared values the response remains readable but the current prompt cannot be rendered from that example. A prompt without arguments can use a plain Markdown file without frontmatter.

For a larger example, use `examples/scenario/README.md` with supporting files, or link to files under the package's `assets/` directory. Relative assets remain within the package. Do not duplicate the canonical prompt body or add a nested `PROMPT.md`.

## Inspect examples

After `npm ci`, run `node scripts/agent-prompts.mjs examples <package-directory>`. The reference command discovers direct Markdown files in `examples/` and direct child directories containing `README.md`, in deterministic path order. It skips hidden entries, the `assets` directory, and symlink entries, and limits each inspected example to 1 MiB. It returns the response Markdown, argument values, missing arguments, and diagnostics. When all declared argument values are available and valid, it renders the current canonical prompt. That rendering is not necessarily the exact prompt used to produce an older response.

Malformed conventional metadata or unknown argument names are example diagnostics, not additional package conformance requirements. The command exits 1 when an inspected example has errors; missing values alone are reported as incomplete and do not cause an error. The inspector does not assess response provenance, capability availability, or prompt quality.

## Prompt gallery

The gallery below links to pages generated from the repository's actual `examples/*/PROMPT.md` files. Each is a separate package; its optional nested `examples/` directory contains demonstrations, not additional prompt packages. Names and capabilities are illustrative: a reference is not proof that a skill or server is installed or available. Run `npm run check` to validate the repository's examples.
