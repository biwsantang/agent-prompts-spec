# Evaluating prompts

Use realistic requests, expected outcomes, and optional fixture paths in `evals/evals.json`, with input files under `evals/files/` when useful. This optional authoring convention adapts the [Agent Skills evaluation guidance](https://agentskills.io/skill-creation/evaluating-skills); its shape and presence are not package-validity requirements. The [create-website evaluation](https://github.com/biwsantang/agent-prompts-spec/blob/main/examples/create-website/evals/evals.json) is an evaluation plan, not a recorded result.

## Example evaluation plan

| Part | Example |
| --- | --- |
| Task | Review a small API change that removes a response field. |
| Fixture | A sanitized diff, the old API contract, and a test that expects the field. |
| Expected outcome | Identify the compatibility break, cite evidence, and avoid claiming unrun tests. |
| Baseline | Give the agent the original user request and fixture. |
| Candidate | Give the same agent the rendered review prompt and the identical fixture. |
| Observation | Record actual outputs, evidence, model, settings, time and cost when available. |
| Revision | If the candidate misses the contract, clarify the evidence request and rerun both conditions. |

This table is an **evaluation design**, not a claim that a run happened. Use isolated contexts and consistent inputs and capabilities. Compare actual outputs, not merely whether a prompt was read. Grade limitations honestly, keep examples separate from evidence, and avoid extrapolating reliability from a few cases. No separate evaluation service is required.

## Assess behavior and evidence

Choose checks that fit the intended task, not a universal response template.

| Concern | Evidence to look for |
| --- | --- |
| Outcome and deliverables | The requested artifact or findings, not only a description of them |
| Decisions and recovery | Appropriate handling of relevant conditions and recoverable in-scope failures |
| Completion and blockers | Whether completed work, remaining requirements, and genuine blockers are distinguished |
| Communication | Meaningful, proportionate updates when the task warrants them |
| Verification | Checks actually executed, their outcomes, and explicit gaps |

For sustained-work prompts, include a recoverable failure and a genuine blocker when they matter. Record the client, model, capabilities, inputs, and environment when available. Fewer tool calls or tokens alone do not establish a better outcome. A response example or a single execution does not by itself prove an evaluation passed. Record the prompt revision and run conditions with evaluation evidence when useful, outside the response body.

## Illustrative results and revision

The following is a **fictional walkthrough**, not a recorded evaluation or evidence that this prompt improves an agent:

- **Fixture:** an API diff removes `customer.phone`; the old contract and a client test still require it.
- **Illustrative baseline response:** “The change simplifies the response,” with no mention of the client test.
- **Illustrative candidate response:** “Removing `customer.phone` can break clients that require it,” citing the old contract and test.
- **Observation:** in this illustration, the candidate identifies the compatibility risk the baseline missed; the result says nothing about other tasks or models.
- **Limitation:** a single hypothetical case provides no measured effect, test execution, model result, or reliability evidence.
- **Possible revision:** if a real candidate instead missed the test, add “compare changed fields with the previous contract and relevant client tests,” then rerun both conditions with the same fixture and record the actual results.
