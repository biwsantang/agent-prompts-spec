# Creating prompts

Start with an outcome that a person will request repeatedly. A prompt frames that task; a skill may be better for a reusable agent procedure or domain knowledge. Inspect existing capabilities and select only those needed for the task. A reference is a hint, not a dependency installer or access grant.

Choose a short directory and matching lowercase name. Write a description that says what the task does and when it helps. In the body, state the goal, relevant context, constraints, and what a useful result should contain. Markdown headings such as prerequisites, instructions, expected output, and acceptance criteria are useful but optional.

Introduce an argument only where authors need to customize a stable part of the task. Use `{{name}}`, declare the argument, and decide whether it is required. Avoid duplicating long skill procedures, credentials, tool schemas, or example output presented as evidence. Validate the package and run realistic comparisons when an appropriate runtime is available. Report unresolved references and untested behavior.
