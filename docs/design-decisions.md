# Design decisions and limitations

Agent Skills supplies the familiar name, directory, description, metadata, and YAML conventions. Agent Plugins defines skills, MCP, and reverse-domain client extensions, but does not standardize prompt components; this draft does not assert otherwise. MCP names are client configuration, not global server identities. See the upstream [Agent Skills specification](https://agentskills.io/specification), [Agent Plugins specification](https://agent-plugins.org/specification), and [MCP documentation](https://modelcontextprotocol.io/).

The draft uses a single-pass placeholder convention because none of those standards defines portable prompt argument substitution. Opaque identifiers allow existing client names without claiming interoperability; they cannot reliably identify external repositories or disambiguate conflicting names. Resolving such references and cross-client discovery remain implementation-specific. No external reference is fetched by the validator.

Starlight was chosen over a bespoke site because it provides static output, accessible documentation navigation, search, syntax highlighting and themes without a server. The reference validator uses a small Node.js YAML parser and JSON Schema implementation; it is a conformance aid, not an agent runtime. Tests do not demonstrate real client integration or prompt quality.
