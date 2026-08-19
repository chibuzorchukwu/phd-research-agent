Extension notes

- Command: `PhD Research Agent: Start` (command id: phdResearchAgent.start)
- Build: `npm install` then `npm run compile`
- Run in VS Code: Press F5 to open the Extension Development Host
- The extension creates a simple webview UI and attempts to invoke Copilot commands when the user clicks "Invoke Copilot". If Copilot commands are not present, a message is shown.

Next steps you might want to take:

- Wire the webview to a backend service for stateful conversations and retrieval plugins.
- Add extension settings for an OpenAI key and forward messages from webview to OpenAI.
- Improve Copilot integration if GitHub exposes stable commands in the future.
