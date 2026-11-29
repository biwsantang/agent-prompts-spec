# Evaluating prompts

Start with two or three realistic user requests that vary in context and include an edge case. Write a human-readable expected outcome and optional fixture paths in `evals/evals.json`; see the repository's review-pull-request example. The format adapts the [Agent Skills evaluation guidance](https://agentskills.io/skill-creation/evaluating-skills); it is optional and has no effect on package validity.

Useful comparisons include the original request versus the enhanced prompt, the prompt alone versus the prompt with its referenced skills, or a previous revision versus an update. Run each condition in an isolated context with the same task, fixtures, model, settings, and available capabilities. Record versions, actual output, evidence, and costs or elapsed time where available. Inspect whether the result satisfies observable task outcomes, not merely whether the prompt was read.

Grade failures and uncertainty honestly, then make a targeted change and repeat. A few cases show examples of behavior, not broad statistical reliability. Never call an example output or an unexecuted case a successful evaluation. There is no separate evaluation service in this project.
