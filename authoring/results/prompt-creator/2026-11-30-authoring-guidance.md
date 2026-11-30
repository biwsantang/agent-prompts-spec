# Authoring guidance evaluation — 2026-11-30

## Creator skill

Skillkit ran the focused `guidance-suite.json` cases with the updated skill and the previous skill as a baseline in disposable local fixtures. Codex CLI was requested with `gpt-6.2-sol`; shell access was enabled. For both the simple explanation and sustained frontend-fix requests, candidate and baseline produced a prompt package, and all four packages passed the repository validator. Manual review found proportionate instructions for the simple task and work, verification, blocker, and completion guidance for the sustained task in both versions.

The automated suite checks file existence, not quality. Model identity and native skill selection were not established by the traces; fixture isolation was not verified. The baseline also showed the desired behavior. These observations do not establish a causal improvement or reliability.

## Example pilots

Fresh Codex CLI sessions with `gpt-6.2-sol` requested ran the example bodies against disposable scenarios:

- **Explain concept:** explained a message queue using a café analogy and practical retry and ordering caveats.
- **Review pull request:** identified a synthetic admin-only deletion authorization regression, cited the diff and policy, and disclosed that the external review skill and GitHub MCP were unavailable. Endpoint behavior was not tested.
- **Create website:** produced and then refined a standalone fictional library page with seven-day hours and internal event links. The verified rerun reused the first run's page. It reported the exact requested design and test skills and Playwright MCP unavailable, named its available substitutes, and explicitly left browser rendering, keyboard navigation, and mobile layout unverified. Its reported checks were file-level.

These are small illustrative pilots, not evidence of general reliability. The examples' declared capabilities do not guarantee client invocation, and these local fixtures are not verified isolation boundaries.
