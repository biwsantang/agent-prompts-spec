# Overview

Agent Prompts is a draft format for a reusable task request. A package can be one human-readable `PROMPT.md`, with an optional list of required arguments, capability references, and supporting files. A user or compatible client can validate the package, substitute supplied values, and use the rendered text in an agent conversation.

## Why a prompt package?

A task such as reviewing an API change often benefits from the same scope, constraints, and expected outcome across many requests. Keeping those instructions in a named package makes them easier to inspect, version, adapt, and share. A prompt can reference reusable skills or configured MCP servers without duplicating them.

## How it relates to other capabilities

Agent Skills package reusable agent knowledge and procedures; Agent Plugins package capabilities; MCP connects clients to external tools and context. These projects are independent. A prompt is a reusable request and may refer to them, but a reference does not install or invoke anything, guarantee availability, or grant permission. The same name can mean different things in different client inventories.

Start with the quickstart to create and render a package. The client integration guide shows version dispatch, validation, resolution, and a small demonstration client. Native discovery in a particular agent is not established by these examples.
