# External review guide

This is `0.1.0-draft`, an invitation to review, not a stable standard or an assertion of adoption. Begin with the specification in `SPECIFICATION.md`, then review the schema and language-neutral suite in the source repository. The Python implementation was independently coded against the written contract in a different language; it shares the suite with the JavaScript reference, uses a related Markdown parser family, and has not been independently authored or reviewed.

Feedback is particularly useful on:

1. Whether the minimal package and its YAML 1.2 core rules are clear enough to implement independently.
2. Whether `metadata.agent-prompts-version` and its permanent implicit `0.1` default provide sufficient evolution without adding a mandatory field.
3. Whether exact inventory matching, candidate identity deduplication, and explicit missing or ambiguous results are adequate for client integrations.
4. Whether package-local links, symlinks, template escaping, optional arguments, and resource limits are specified precisely enough.
5. Whether the test suite omits a realistic case, or two independent client implementations interpret any requirement differently.

Known limit: the same reference can map to different capabilities in different client inventories. This draft does not define a global identity, repository locator, registry, installation protocol, or authorization mechanism. Nor does it claim that Codex or Claude natively discovers `PROMPT.md` packages. Review the latest [GitHub Actions results](https://github.com/biwsantang/agent-prompts-spec/actions) for the revision being discussed.

Open a [GitHub issue](https://github.com/biwsantang/agent-prompts-spec/issues/new) or propose a change with a concrete input, expected behavior, observed behavior, and compatibility impact. Do not include sensitive source material in public cases.
