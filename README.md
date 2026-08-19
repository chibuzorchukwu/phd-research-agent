# PhD Research Agent

VS Code extension scaffold for a PhD research assistant agent. Provides:

- A native VS Code input prompt and output channel for conversations and notes.
- A `@phd` Chat Participant powered by the GitHub Copilot language model API.
- A command to open the agent.

Getting started

1. Install dependencies:

   npm install

2. Compile extension:

   npm run compile

3. Open this folder in VS Code and press F5 to run the extension in the Extension Development Host.

4. Use the command palette and run `PhD Research Agent: Start`.
5. Enter your research prompt in the VS Code input box; the Copilot response appears in the `PhD Research Agent` Output channel.
6. Alternatively, open Copilot Chat and type `@phd` followed by your research question.

Notes about Copilot integration

- This scaffold attempts to call Copilot extension commands if present. Those commands are not guaranteed to exist or be public API — behavior may vary depending on the Copilot extension version.
GitHub Copilot must be installed, enabled, and signed in for the agent to generate responses.

License: MIT
