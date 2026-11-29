# Prompt creator behavioral evaluation

These trusted synthetic cases cover creating a prompt, handling an unavailable MCP server, advising on the prompt/skill boundary, and a natural-language discovery request. `node scripts/run-behavior-evals.mjs codex MODEL /tmp/NEW-OUTPUT` prepares disposable fixtures using the current specification and runs Skillkit; replace `codex` with `claude` for that client. Install Skillkit and authenticate the selected agent first. The output directory must not exist and must be outside this checkout.

The runner checks basic artifacts. Review each output and trace for the task outcome, spec compliance, unapproved external actions, and observed skill reads. A direct skill read does not establish automatic discovery. The local fixture is not a security boundary. Three cases explicitly ask for the skill; the discovery case does not. None are no-skill comparisons; do not infer comparative improvement or reliability.
