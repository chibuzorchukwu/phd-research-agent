import * as vscode from 'vscode';

export function activate(context: vscode.ExtensionContext) {
  const disposable = vscode.commands.registerCommand('phdResearchAgent.start', () => {
    const panel = vscode.window.createWebviewPanel(
      'phdResearchAgent',
      'PhD Research Agent',
      vscode.ViewColumn.One,
      {
        enableScripts: true
      }
    );

    panel.webview.html = getWebviewContent();

    panel.webview.onDidReceiveMessage(async (message) => {
      switch (message.command) {
        case 'invokeCopilot':
          // Try to call a Copilot command if available. Wrapping in try/catch because
          // Copilot commands are not part of the public API and may not exist.
          try {
            // Attempt a few plausible Copilot command IDs. These may change.
            const candidates = [
              'github.copilot.generate',
              'github.copilot.openChat',
              'github.copilot.refresh'
            ];
            let executed = false;
            for (const cmd of candidates) {
              try {
                await vscode.commands.executeCommand(cmd);
                executed = true;
                break;
              } catch (err) {
                // ignore and try next
              }
            }
            if (!executed) {
              vscode.window.showInformationMessage('GitHub Copilot commands not available.');
            }
          } catch (err) {
            vscode.window.showErrorMessage('Error while invoking Copilot: ' + String(err));
          }
          break;
        case 'log':
          console.log('Agent webview:', message.text);
          break;
      }
    }, undefined, context.subscriptions);
  });

  context.subscriptions.push(disposable);
}

export function deactivate() {}

function getWebviewContent(): string {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>PhD Research Agent</title>
</head>
<body>
  <h1>PhD Research Agent</h1>
  <div>
    <textarea id="input" rows="6" style="width:100%" placeholder="Ask the agent a question or write a prompt..."></textarea>
    <div style="margin-top:8px">
      <button id="send">Send</button>
      <button id="invoke">Invoke Copilot (if available)</button>
    </div>
    <pre id="out" style="margin-top:12px;background:#f3f3f3;padding:8px;height:200px;overflow:auto"></pre>
  </div>
  <script>
    const vscode = acquireVsCodeApi();
    document.getElementById('send').addEventListener('click', () => {
      const text = document.getElementById('input').value;
      const out = document.getElementById('out');
      out.textContent += '\n> ' + text + '\n(You can wire this to a backend or use extension settings to call an API)\n';
      vscode.postMessage({ command: 'log', text });
    });
    document.getElementById('invoke').addEventListener('click', () => {
      vscode.postMessage({ command: 'invokeCopilot' });
    });
  </script>
</body>
</html>`;
}
