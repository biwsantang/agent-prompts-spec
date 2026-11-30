# Agent Prompts specification

## 1. Status, scope, and terminology

**Specification:** 0.1.0-draft · **Format:** 0.1 · **Status:** draft; subject to change. Agent Prompts defines a reusable task prompt package. It is independent of Agent Skills, Agent Plugins, MCP, any model, client, or registry. It does not define an execution engine, dependency installer, or permission system.

The key words **MUST**, **MUST NOT**, **SHOULD**, and **MAY** have the meanings in RFC 2119 and RFC 8174 when capitalized. Sections 1–9 are normative; section 10 is non-normative. In a discrepancy, this specification governs over the schema or reference implementations.

| Term | Meaning |
| --- | --- |
| Package | A directory containing the required `PROMPT.md`. |
| Package root | The filesystem-resolved package directory. |
| Client | An application that discovers, loads, renders, or uses a prompt. |
| Renderer | A component performing argument substitution. |
| Capability inventory | Client-configured associations between a reference and capability identities. |
| Format version | The rules for interpreting the package; distinct from an author's prompt revision. |

## 2. Package and filesystem boundaries

`PROMPT.md` MUST resolve within the package root after symlink resolution. The entry file MUST be UTF-8 and contain YAML frontmatter followed by a nonempty Markdown body. Optional `examples/`, `assets/`, and `evals/` directories MUST NOT contain another entry named `PROMPT.md` in any letter case, at any depth, including through a directory symlink. Supporting directories reached through symlinks MUST resolve inside the package root. Clients MUST NOT recursively discover prompt packages within these supporting directories after identifying their parent package. Other files and directories are optional; their semantics are not standardized unless stated here.

Relative Markdown links and image destinations in the entry and supporting `.md` or `.markdown` files MUST resolve relative to the directory containing that Markdown file, and MUST resolve inside the package root after symlink resolution. This includes reference-style Markdown links. Supporting Markdown files MUST be readable UTF-8 and resolve inside the package root. Directory symlinks followed during package inspection MUST resolve inside the package root; Git administrative entries named `.git` are excluded from package inspection. Cycles MUST NOT cause unbounded traversal. Query strings and fragments are not part of the local filesystem path. Missing local files are invalid. Fragment-only, query-only, and absolute URL links are not local files to resolve. Local skill references also MUST resolve inside the package root after symlink resolution. Clients SHOULD limit resource sizes; they MAY reject resources exceeding documented safety limits, including excessive alias expansion.

A nonempty fragment on a Markdown link to the current Markdown document or another local `.md` or `.markdown` document MUST identify a heading in that document. Percent-decode the fragment as UTF-8 before matching, case-sensitively. For each Markdown heading in document order, form an identifier from its visible inline text: lowercase it; retain Unicode letters, combining marks and numbers, ASCII spaces, underscores, and hyphens; remove other characters; then replace each ASCII space with a hyphen. If that identifier is already used, append `-1`, `-2`, and so on until unique. Unicode is not normalized. Inline code and image alternative text count as visible text; soft and hard line breaks count as spaces. Raw HTML, including custom HTML IDs, is not part of this heading algorithm. Renderers may use different anchor algorithms; this rule does not guarantee interoperability with every renderer. Links to non-Markdown resources may have fragments whose meaning is outside this specification. External URLs are not fetched or checked for availability as part of package validation.

## 3. Frontmatter and field definitions

The file MUST start with a `---` line, a YAML 1.2 core-schema mapping, and a closing `---` line. Mapping keys at every level MUST resolve to strings. Parsers MUST safely parse YAML, reject duplicate keys after alias resolution, unresolved or custom tags, unresolved aliases, and non-mapping frontmatter. Standard YAML core tags are allowed. Parsing MUST NOT execute code or fetch references.

| Field | Requirement |
| --- | --- |
| `name` | Required string, 1–64 lowercase ASCII letters, digits, and single hyphens; no leading or trailing hyphen; MUST match the package directory name. |
| `description` | Required nonempty string up to 1024 characters; describes the task and when it is useful. |
| `license` | Optional nonempty string identifying a license or bundled license file. It does not grant permissions by itself. |
| `metadata` | Optional mapping of string keys to string values; includes the reserved `agent-prompts-version` key. Values are untrusted data, not instructions or executable content. |
| `arguments` | Optional list of objects with required `name` and `description`. Every declared argument is required at rendering; there is no `required` flag. Names start with a lowercase ASCII letter, then use lowercase ASCII letters, digits, or single hyphens; they MUST NOT end with a hyphen and have a maximum of 64 characters. Names MUST be unique, descriptions nonempty, and additional object fields are forbidden. |
| `skills`, `mcp` | Optional lists of unique nonempty strings identifying capabilities; see section 6. |

Unknown top-level fields MUST be rejected in format 0.1. Extension data belongs in `metadata`; unrecognized metadata keys MUST be preserved as data and MUST NOT alter core behavior.

## 4. Format versions and evolution

The format version is not the author's `metadata.version`. This draft defines format `0.1`. A package MAY declare `metadata.agent-prompts-version: "0.1"`; omission MUST always mean `0.1`. The reserved value MUST be a string matching `major.minor`, with decimal integers and no leading zeroes except zero itself. A malformed value is invalid.

Before applying a version-specific schema, clients MUST safely parse the version-detection envelope and identify the version. A client that does not support the declared version MUST report `unsupported-version` and MUST NOT render or execute it as another version. Clients MUST NOT infer this version from an author revision, filename, or registry.

Every published version defines its own schema and suite. A future version that changes accepted fields or semantics MUST use a new `major.minor` identifier and specify migration and default behavior. Future versions MUST retain YAML 1.2 core frontmatter, string mapping keys, and the reserved metadata key as the version-detection envelope. Draft revisions may change; the identifier does not yet promise stability.

## 5. Arguments and rendering

A recognized `{{name}}` in the Markdown body denotes a declared argument; every recognized placeholder MUST have a declaration. Names use the argument rule in section 3. Substitution MUST be literal and single-pass: inserted text is not interpreted again as a template. A backslash immediately before a recognized placeholder escapes it; remove that backslash during rendering and leave the placeholder literal. Other braces are ordinary text.

Every declared argument MUST be supplied as a string before rendering, even if it is not used in the body. An explicitly supplied empty string is a string and is permitted. Supplied values MUST be strings and MUST name declared arguments; clients MUST reject unknown names and non-string values. Clients MUST NOT silently execute substituted text as code. Substitution is not a trust boundary: the agent still sees the resulting text.

## 6. Skill and MCP reference resolution

For **each** reference declared in `skills` or `mcp`, the Markdown body MUST contain an explicit instruction that names the exact reference and explains when or how to use that capability. An instruction MAY be conditional on availability and authorization. If a capability is unavailable, report it and follow the client policy in section 7 rather than claiming it was used.

The exact reference MUST appear as visible Markdown inline text or inline code. Link labels count; link destinations, raw HTML attributes, fenced code blocks, and indented code blocks do not. When matching an occurrence, the immediately preceding and following characters, if present, MUST NOT be a Unicode letter or number, underscore, or hyphen. The check is case-sensitive and applies independently to every declared reference. This naming rule allows static verification; it does not make natural-language intent machine-verifiable. An author or reviewer MUST also check that the mention is an actual instruction and gives the capability a role.

References are case-sensitive opaque strings. A `./` skill reference identifies a package-contained directory with `SKILL.md` and uses section 2's path rules. A `./` MCP reference is an opaque inventory key, not a path. Other strings, including `plugin:skill` and external repository identifiers, have client-specific meaning and do not define a globally portable locator.

For non-local references, clients use a configured inventory. Each record has a kind (`skill` or `mcp`), a nonblank reference string, and a nonblank client-defined stable identity string. A client MUST report an invalid inventory rather than resolve malformed records. For each reference, compare the entire string and kind exactly and deduplicate candidate identities:

| Distinct identities | Required result |
| --- | --- |
| Zero | `missing` |
| One | `resolved` |
| More than one | `ambiguous` |

Clients MUST report missing and ambiguous capabilities and MUST NOT silently select a candidate or represent them as resolved. A prompt may still be structurally valid. The same inventory gives the same result, but matching strings across different inventories do not establish a global identity. References MUST NOT cause automatic installation, fetching, execution, or permission approval. MCP configuration, credentials, and tool schemas do not belong in prompt metadata.

## 7. Client processing and failure behavior

A client MAY choose its own discovery locations and ordering. For each selected package it MUST apply the package boundary and safe YAML envelope rules, read and dispatch the format version, then apply that version's schema and package rules. It MUST NOT apply the 0.1 schema to an explicitly unsupported version and report the result as ordinary 0.1 validity.

After structural validation, clients check arguments and resolve capabilities separately. Invalid packages and unsupported versions MUST NOT be rendered as valid packages. Missing or ambiguous capabilities are not structural failures; the client decides whether to report and proceed with a reduced workflow, ask the user, or stop. A client MUST preserve the directory/name rule. Client-specific Agent Plugins integrations MAY use a controlled reverse-domain extension namespace without adding unsupported fields to portable manifests. Legacy plugin and external repository discovery remain client-specific.

## 8. Security and trust

Prompts, metadata, supporting files, and supplied arguments are untrusted. Review them before use and apply existing client authorization and safety rules. A syntactically valid package does not establish that content is safe, capabilities exist, or a user authorized an action. Never treat a reference as a grant of permission. Clients SHOULD avoid following links outside the package root and document any resource limits.

## 9. Conformance

A conforming **package** satisfies the 0.1 schema and the package, version, placeholder, capability-instruction, and local-path requirements. A structural validator can check literal mentions, but MUST NOT claim to have verified that a natural-language instruction is meaningful or will be followed. A conforming **renderer** implements section 5 and rejects unsupported versions. A conforming **client** implements the applicable loading, version dispatch, resolution, failure, and trust requirements. Validation cannot establish external dependency availability or prompt quality.

The language-neutral suite in `conformance/` covers representative validation, rendering, and resolution cases. Validators MUST apply the normative requirements even when a case is absent. The suite's categories are stable for covered cases; implementations MAY provide more detailed diagnostics. A passing suite is evidence for those cases, not proof of complete conformance or native client compatibility.

## 10. Examples and design notes (non-normative)

A minimal package needs only the file below:

```markdown
---
name: explain-concept
description: Explain a topic with a simple example.
---

Explain the topic in plain language.
```

The directory must be named `explain-concept`. Optional `examples/` show concrete applications, `assets/` contain supporting resources, and `evals/` can hold evaluation cases and fixtures. Their internal formats and the presence of evaluations are not conditions of package validity; the package boundary and single-entry rules still apply. A skill or MCP reference expresses a desired capability and is paired with a named instruction in the body. Actual discovery, permissions, and availability remain with the client.

### Authoring prompt instructions

Authors can describe the task, context, constraints, approach, decisions, deliverables, verification, and completion in the Markdown body when useful. Scale structure to the task. Headings and diagrams are optional; diagrams describe intent rather than an executable workflow and do not guarantee agent behavior. See the authoring guide for examples and evaluation guidance.

### Example authoring convention

An example demonstrates a use of the canonical prompt and a possible or observed result; it is distinct from an evaluation. Authors may place standalone Markdown files under `examples/` or use a direct child directory with `README.md` and supporting assets. Optional example frontmatter can include `title`, `description`, `kind`, `arguments`, and `prompt-version`; this convention does not add fields to prompt frontmatter or change package validity. `kind` can describe an `illustrative` or `observed` example; absent provenance is unspecified. Argument values correspond to declared prompt arguments and are strings. Missing values leave an example incomplete for rendering. The client renders from the current `PROMPT.md` rather than treating an example as another prompt. An example revision differs from the format version; a past observed result is not evidence of a successful evaluation or of the result for a newer revision.

A prompt that declares capabilities explicitly instructs the agent how to use each one:

````markdown
---
name: ui-concept
description: Develop and review a UI concept.
skills:
  - designkit:design
mcp:
  - figma
---

Invoke the `designkit:design` skill to develop the UI direction.
Use the `figma` MCP server to inspect the selected design.
If either capability is unavailable, report it and proceed only as appropriate.
````

These identifiers are illustrative. Their presence neither installs a capability nor authorizes an action; the client resolves them and applies its own invocation and permission rules.
