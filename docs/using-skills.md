# Using skills

A prompt may list desired capabilities in `skills`. The client resolves external names against its own configured inventory; the format does not install or invoke them. Structural validity and capability availability are separate results.

| Reference | Meaning | Expected resolution |
| --- | --- | --- |
| `review` | Standalone skill name | One exact skill record is resolved; none is missing. |
| `engkit:review` | Illustrative plugin-qualified identifier | Matches the complete string and `skill` kind; the namespace has client-defined meaning. |
| `./skills/review` | Package-contained skill directory | Validate the directory and its `SKILL.md` inside the package root; do not look it up in the inventory. |
| `github:example-org/shared-skills/review` | Illustrative external identifier | An opaque inventory key; it is not a standardized repository locator or an instruction to fetch. |

For a non-local reference, repeated inventory rows with the same identity count once. Two distinct matching identities are `ambiguous`; no matching identity is `missing`. Report either result without silently selecting a replacement. Identical names in two different client inventories do not prove identical capability identity.

Inspect an inventory with `node scripts/agent-prompts.mjs resolve <package-dir> --inventory <inventory.json>`. See the client integration guide for a complete inventory and an end-to-end example.
