# Prompt format reference

This is a reading guide; the specification is authoritative when wording differs. A package directory is named for its required `PROMPT.md` and may include supporting files.

| Field | Status and meaning | Example or constraint |
| --- | --- | --- |
| `name` | Required package identity | `review-change`; lowercase letters, numbers, single hyphens; matches directory; at most 64 characters |
| `description` | Required task and discovery summary | Nonempty string, at most 1024 characters |
| `arguments` | Optional list of `name` and `description` objects | Every declared argument needs a supplied string at render time, even when unused |
| `skills`, `mcp` | Optional lists of capability references | Each exact reference must also have an instruction in the body explaining its role |
| `metadata` | Optional string-to-string mapping | `agent-prompts-version: "0.1"` selects the format; author `version` is separate |
| `license` | Optional license identifier or bundled license file name | A declaration does not itself grant permissions |

Unknown top-level fields, including `compatibility`, are invalid. Argument objects do not accept `required`. Put environment needs in the body and genuinely optional context outside declared arguments.

## Body and substitution

```markdown
---
name: explain-concept
description: Explain a topic to a named audience.
arguments:
  - name: topic
    description: The concept to explain.
---

Explain {{topic}} in plain language.
```

A backslash immediately before a placeholder makes it literal. Values are substituted once, not recursively. The body may include local Markdown links; targets and local skill references must remain inside the package after symlink resolution. Markdown heading fragments use the specification's deterministic algorithm; Unicode combining marks are retained, but other renderers may differ. External URLs are not checked.

## Supporting files

`examples/`, `assets/`, and `evals/` are optional conventions with flexible contents. Each package has one authoritative root `PROMPT.md`; a nested entry with that name, in any letter case, is invalid inside those supporting folders. See [packaging and sharing](packaging.md) and the [complete create-website example](example-create-website.md).

See the [specification](https://biwsantang.github.io/agent-prompts-spec/reference/specification/), [arguments](arguments.md), [skills](using-skills.md), and [MCP](using-mcp.md) guides for the complete requirements.
