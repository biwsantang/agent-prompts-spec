# Agent Prompts specification

**Version:** 0.1.0-draft · **Status:** draft; subject to change.

This document is the authoritative normative contract. MUST, MUST NOT, SHOULD and MAY are used as in RFC 2119 and RFC 8174. Agent Prompts is independent of Agent Skills, Agent Plugins, and MCP; it makes no claim of affiliation or endorsement.

## Package and parsing

A prompt package is a directory containing `PROMPT.md`, which MUST resolve within the package root after symlink resolution. Other files and directories are optional and have no standardized semantics unless stated here. `PROMPT.md` MUST be UTF-8, start with a `---` line, contain a YAML mapping, end its frontmatter with a `---` line, and be followed by a nonempty Markdown body. Parsers MUST use safe YAML parsing, reject duplicate mapping keys and reject non-mapping frontmatter. Parsing MUST NOT execute code or fetch references. Unknown top-level fields MUST be rejected in this draft; `metadata` is the extension mechanism. The schema describes frontmatter only; package and body rules also apply.

## Frontmatter

- `name` (required): 1–64 lowercase ASCII letters, digits and single hyphens; it MUST NOT begin or end with a hyphen and MUST match the package directory name.
- `description` (required): nonempty string of at most 1024 characters describing the task and when it is useful.
- `license` (optional): nonempty string identifying a license or a bundled license file. It conveys no permissions by itself.
- `compatibility` (optional): nonempty string up to 500 characters describing environment needs.
- `metadata` (optional): mapping of string keys to string values; clients MUST treat values as untrusted data and MUST NOT interpret them as instructions or executable content.
- `arguments` (optional): list of objects with `name`, `description`, and optional `required` (boolean; default false). Names use lowercase ASCII letters, digits and single hyphens, beginning with a letter, up to 64 characters. Names MUST be unique. Descriptions are nonempty strings. Additional object fields are not allowed.
- `skills` and `mcp` (optional): lists of nonempty, unique strings. References are case-sensitive opaque identifiers interpreted in the client environment; a client MUST NOT infer a globally unique identity from them. `plugin:skill` and local names such as `review` are examples of client-specific names, not globally standardized resolution. A relative skill path beginning `./` identifies a package-contained directory with `SKILL.md`. Relative MCP paths have no defined meaning. Other reference syntaxes, including remote repository identifiers, are opaque and client-specific.

## Arguments and substitution

In the Markdown body, `{{name}}` denotes a declared argument; all recognized placeholders MUST have a matching definition. Names follow the argument name rule above. Substitution is literal, single-pass string replacement: inserted text MUST NOT be interpreted again as a template. A backslash immediately before a recognized placeholder escapes it and is removed during rendering; the placeholder remains literal. Other braces are ordinary text. Required arguments MUST be supplied as strings before rendering; missing optional arguments render as the empty string. Clients MUST NOT silently execute or interpret substituted content as code. This mechanism does not provide a trust boundary: an agent still sees substituted content in its prompt.

## References and security

All relative file links in the Markdown body and local skill references MUST resolve within the package root, including after symlink resolution. Links to missing local files are invalid. Anchors and absolute web links are not local files. A consumer MUST NOT automatically install, fetch, execute, or grant permissions based on a reference. Resolve external names using client configuration; ambiguity and unavailability MUST be reported and MUST NOT be represented as successful resolution. The prompt may still be structurally valid. A client decides whether to proceed with a reduced workflow, ask the user, or stop. MCP credentials, server configuration, and tool schemas do not belong in prompt metadata.

Prompts and supporting files are untrusted input. Review them before use; existing client authorization and safety rules apply. Clients SHOULD limit resource sizes and avoid following links outside the package root.

## Discovery and integration

Discovery locations and ordering are client-specific. A client MAY accept a package directory or discover `PROMPT.md` files. It MUST preserve the directory/name rule. Agent Plugins standardizes skills and MCP servers, not Agent Prompts: a client-specific integration MAY use its own controlled reverse-domain extension namespace, without adding unsupported fields to portable manifests. Legacy plugin directories and external repositories require client-specific discovery. Neither placement nor a reference guarantees availability.

## Conformance

A conforming package satisfies the schema and all package, substitution, and local-path requirements above. A conforming renderer implements substitution and missing-argument behavior. Validation cannot establish external dependency availability or prompt quality. Evaluation is optional; isolated comparisons with realistic requests and recorded evidence are recommended. `evals/evals.json` is an authoring convention, not a validity requirement.
