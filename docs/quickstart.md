# Quickstart

Create a prompt, validate it, and render an argument locally. You need Node.js 22.12 or later and a checkout of this repository with `npm ci` completed. Commands below use a POSIX shell and run from that checkout. This example uses `/tmp`; choose another directory if preferred.

## 1. Create a package

```sh
mkdir -p /tmp/agent-prompts-quickstart/explain-concept
cat > /tmp/agent-prompts-quickstart/explain-concept/PROMPT.md <<'PROMPT'
---
name: explain-concept
description: Explain a topic using an intuitive example.
arguments:
  - name: topic
    description: The concept to explain.
    required: true
---

Explain {{topic}} in plain language. Start with an intuitive example.
PROMPT
```

The directory and `name` must match. `PROMPT.md` is the only required package file.

## 2. Validate the package you created

```sh
node scripts/agent-prompts.mjs validate /tmp/agent-prompts-quickstart/explain-concept
```

Expected output: `Valid prompt package (structural checks only; review capability instructions; external references not resolved).` Inspect its metadata with `node scripts/agent-prompts.mjs read /tmp/agent-prompts-quickstart/explain-concept`.

## 3. Supply an argument and render

```sh
printf '%s\n' '{"topic":"message queues"}' > /tmp/agent-prompts-quickstart/values.json
node scripts/agent-prompts.mjs render /tmp/agent-prompts-quickstart/explain-concept --args /tmp/agent-prompts-quickstart/values.json
```

The rendered text is `Explain message queues in plain language. Start with an intuitive example.` If `topic` is absent, rendering fails instead of guessing. Values are substituted once as text; they are not executed.

## 4. Use the result

Copy the rendered text into an agent, or have a client integrate the parser and renderer. This repository does not establish native prompt-package discovery in a particular client. See the client integration guide for an end-to-end demonstration with a capability inventory.
