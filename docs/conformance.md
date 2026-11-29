# Conformance

The schema validates frontmatter; it cannot enforce directory names, body substitutions, file-system containment, or capability availability. Use the reference validator and fixture suite for package rules. Passing validation establishes structural validity, not security, runtime availability, or prompt quality.

The repository contains the [frontmatter JSON Schema](../schemas/prompt.schema.json). A deployed documentation build also includes `schemas/prompt.schema.json` beneath its base URL.

## Shared suite and independent implementation

The [shared suite](../conformance/cases.json) contains language-neutral validation, rendering and inventory-resolution cases. The JavaScript and separately coded Python implementations execute the same cases without invoking each other or sharing implementation code. The Python implementation has not been independently authored or reviewed; a pass is evidence for the cases covered, not proof of full conformance. Use `npm run check` to run both.
