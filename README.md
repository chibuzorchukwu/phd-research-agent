# PhD Research Agent

VS Code extension scaffold for a PhD research assistant agent. Provides:

- A webview-based agent UI for conversations and notes.
- A command to open the agent.
- Attempts to invoke GitHub Copilot commands when available; otherwise it uses the webview for user input.

Getting started

1. Install dependencies:

   npm install

2. Compile extension:

   npm run compile

3. Open this folder in VS Code and press F5 to run the extension in the Extension Development Host.

4. Use the command palette and run `PhD Research Agent: Start` to open the agent webview.

Notes about Copilot integration

- This scaffold attempts to call Copilot extension commands if present. Those commands are not guaranteed to exist or be public API — behavior may vary depending on the Copilot extension version.
- For advanced AI features you can wire the webview to a backend or store an OpenAI API key in extension settings and forward messages from the webview.

License: MIT
