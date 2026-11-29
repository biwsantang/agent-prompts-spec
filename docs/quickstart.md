# Quickstart

Create a prompt, validate it, and render an argument locally. You need Git, Node.js 22.12 or later, and npm. Commands use a POSIX shell and run from the repository checkout; the example package uses `/tmp`.

## 0. Get the reference implementation

```sh
git clone https://github.com/biwsantang/agent-prompts-spec.git
cd agent-prompts-spec
npm ci
```

If you already have a checkout, run `npm ci` there instead. The reference CLI prepares prompt text; it is not an agent runtime.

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

Copy the rendered text into an agent, or have a client integrate the parser and renderer. This repository does not establish native prompt-package discovery in a particular client. See [how it works](how-it-works.md), [troubleshooting](troubleshooting.md), and the [client integration guide](client-integration.md) for an end-to-end demonstration with a capability inventory.
