# Conformance

The [frontmatter schema](../schemas/prompt.schema.json) is only one part of validation. The [shared suite](../conformance/cases.json) also exercises package boundaries, rendering, version dispatch, and inventory resolution. Passing it is evidence for the covered cases, not proof of security, complete conformance, runtime availability, or output quality.

## Package author checklist

- `PROMPT.md` is UTF-8, inside its package, and has safe YAML frontmatter and a nonempty body.
- `name` matches the directory; fields, types, and optional metadata follow the draft.
- Placeholders are declared; local links and local skills resolve inside the package.
- Every declared skill and MCP server has a body instruction naming its exact reference and explaining its role; a mention-only check cannot prove that the instruction is actionable.
- Desired external capabilities are documented without presenting them as installed or authorized.
- Run `node scripts/agent-prompts.mjs validate <package-dir>` and report unverified behavior.

## Client implementer checklist

- Parse the safe version envelope and distinguish unsupported versions before applying a version-specific schema.
- Validate package rules in addition to the frontmatter schema; enforce resolved path containment.
- Check for each declared reference in visible Markdown inline text or inline code; a code block or link destination alone is insufficient. Review the instruction's meaning separately.
- Implement literal single-pass rendering, rejection of missing declared values, and rejection of unknown or non-string inputs.
- Resolve exact references against the configured inventory, deduplicate identities, and report missing or ambiguous results.
- Keep authorization, actual tool execution, and client-specific discovery separate from parsing and resolution.
- Run the shared cases and add your own boundary and security tests; record implementation, environment, and limitations.

The JavaScript and separately coded Python implementations run the same suite without calling each other or sharing implementation code. The Python implementation is not independently authored or externally reviewed. Run both with `npm run check`; the Python-only command is documented in the suite README.
