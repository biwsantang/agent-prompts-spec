# Agent Prompts specification

**Version:** 0.1.0-draft · **Status:** draft; subject to change.

This document is the authoritative normative contract. MUST, MUST NOT, SHOULD and MAY are used as in RFC 2119 and RFC 8174. Agent Prompts is independent of Agent Skills, Agent Plugins, and MCP; it makes no claim of affiliation or endorsement.

## Package and parsing

A prompt package is a directory containing `PROMPT.md`, which MUST resolve within the package root after symlink resolution. Other files and directories are optional and have no standardized semantics unless stated here. `PROMPT.md` MUST be UTF-8, start with a `---` line, contain a YAML 1.2 core-schema mapping with string keys at every level, end its frontmatter with a `---` line, and be followed by a nonempty Markdown body. Parsers MUST use safe YAML parsing, reject unresolved or custom YAML tags, reject duplicate mapping keys and reject non-mapping frontmatter. Standard YAML core tags are allowed. Clients MAY reject resources exceeding documented safety limits, including excessive alias expansion. Parsing MUST NOT execute code or fetch references. Unknown top-level fields MUST be rejected in this draft; `metadata` is the extension mechanism. The schema describes frontmatter only; package and body rules also apply.

## Format version and evolution

The format version is distinct from a prompt author's `metadata.version`. This draft defines format version `0.1`. A package MAY declare `metadata.agent-prompts-version: "0.1"`; when omitted, clients MUST interpret it as `0.1`. This reserved key MUST be a string matching `major.minor`, with decimal integers and no leading zeroes except the number zero (for example, `0.1` or `1.0`). A malformed value is invalid. A client that does not support the declared version MUST report `unsupported-version` and MUST NOT render or execute the package as another version. Clients MUST NOT infer the format version from the package's author version, filename, or registry.

Each published format version defines its own schema and conformance suite. A future version that changes accepted fields or semantics MUST use a new `major.minor` identifier and MUST specify migration and default behavior. Future versions MUST retain the YAML 1.2 core frontmatter, string mapping keys, and this metadata key as the version-detection envelope, so `0.1` clients can identify unsupported versions before interpreting version-specific fields. `0.1` clients reject unknown top-level fields, including fields introduced by later versions; extension data belongs in the string-to-string `metadata` map. Unrecognized metadata keys MUST be preserved as data and MUST NOT alter core behavior. The implicit `0.1` default is permanent for packages without a declaration. Draft revisions of this document may change while it is under review; do not assume draft identifiers imply stability.

## Frontmatter

- `name` (required): 1–64 lowercase ASCII letters, digits and single hyphens; it MUST NOT begin or end with a hyphen and MUST match the package directory name.
- `description` (required): nonempty string of at most 1024 characters describing the task and when it is useful.
- `license` (optional): nonempty string identifying a license or a bundled license file. It conveys no permissions by itself.
- `compatibility` (optional): nonempty string up to 500 characters describing environment needs.
- `metadata` (optional): mapping of string keys to string values, including the reserved `agent-prompts-version` key described above; clients MUST treat values as untrusted data and MUST NOT interpret them as instructions or executable content.
- `arguments` (optional): list of objects with `name`, `description`, and optional `required` (boolean; default false). Names use lowercase ASCII letters, digits and single hyphens, beginning with a letter, up to 64 characters. Names MUST be unique. Descriptions are nonempty strings. Additional object fields are not allowed.
- `skills` and `mcp` (optional): lists of nonempty, unique strings. References are case-sensitive opaque identifiers interpreted in the client environment; a client MUST NOT infer a globally unique identity from them. `plugin:skill` and local names such as `review` are examples of client-specific names, not globally standardized resolution. A relative skill path beginning `./` identifies a package-contained directory with `SKILL.md`. Relative MCP paths have no defined meaning. Other reference syntaxes, including remote repository identifiers, are opaque and client-specific; they do not define a globally portable locator.

## Arguments and substitution

In the Markdown body, `{{name}}` denotes a declared argument; all recognized placeholders MUST have a matching definition. Names follow the argument name rule above. Substitution is literal, single-pass string replacement: inserted text MUST NOT be interpreted again as a template. A backslash immediately before a recognized placeholder escapes it and is removed during rendering; the placeholder remains literal. Other braces are ordinary text. Required arguments MUST be supplied as strings before rendering; missing optional arguments render as the empty string. Supplied values MUST be strings and MUST name declared arguments; clients MUST reject unknown argument names and non-string values. Clients MUST NOT silently execute or interpret substituted content as code. This mechanism does not provide a trust boundary: an agent still sees substituted content in its prompt.

## References and security

All relative file links in the Markdown body and local skill references MUST resolve within the package root, including after symlink resolution. Links to missing local files are invalid. Anchors and absolute web links are not local files. A consumer MUST NOT automatically install, fetch, execute, or grant permissions based on a reference. Resolve non-local references against a client-configured capability inventory. The inventory associates each capability kind (`skill` or `mcp`) and exact, case-sensitive reference string with zero or more candidates. Each inventory record has a kind (`skill` or `mcp`), a nonblank reference string, and a nonblank client-defined stable identity string; duplicate inventory records for the same identity count once. A client MUST report an invalid inventory rather than resolving against malformed records. For each declared reference, a client MUST compare the complete string and kind exactly, deduplicate by candidate identity, and report `resolved` for one distinct candidate, `missing` for none, and `ambiguous` for more than one. Clients MUST NOT silently select a candidate in the latter two cases. `./` skill references use the package-local path rule instead of inventory matching. Local MCP references are opaque inventory keys, not paths. Clients MUST report ambiguous and missing capabilities and MUST NOT represent them as resolved. The prompt may still be structurally valid. The same configured inventory and exact references yield the same resolution status, but inventory identities and mappings are not globally standardized; clients MUST NOT claim that matching reference strings alone identify the same capability across different inventories. A client decides whether to proceed with a reduced workflow, ask the user, or stop. MCP credentials, server configuration, and tool schemas do not belong in prompt metadata.

Prompts and supporting files are untrusted input. Review them before use; existing client authorization and safety rules apply. Clients SHOULD limit resource sizes and avoid following links outside the package root.

## Discovery and integration

Discovery locations and ordering are client-specific. A client MAY accept a package directory or discover `PROMPT.md` files. It MUST preserve the directory/name rule. Agent Plugins standardizes skills and MCP servers, not Agent Prompts: a client-specific integration MAY use its own controlled reverse-domain extension namespace, without adding unsupported fields to portable manifests. Legacy plugin directories and external repositories require client-specific discovery. Neither placement nor a reference guarantees availability.

## Conformance

A conforming package satisfies the schema and all package, substitution, version, and local-path requirements above. A conforming renderer implements substitution and missing-argument behavior. Validation cannot establish external dependency availability or prompt quality. Evaluation is optional; isolated comparisons with realistic requests and recorded evidence are recommended. `evals/evals.json` is an authoring convention, not a validity requirement.

## Shared conformance suite

The shared suite defines independent, language-neutral examples of package validation, argument rendering, and inventory resolution. A validator MUST apply the normative requirements even when a case is not in the suite. For supported versions, errors in the shared suite use stable categories; implementations MAY provide more detailed diagnostics. A passing suite is evidence for the covered cases, not proof of complete conformance or native client compatibility. The suite and its runner instructions are in `conformance/`.
