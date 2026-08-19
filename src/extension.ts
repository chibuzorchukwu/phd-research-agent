import * as vscode from 'vscode';

export function activate(context: vscode.ExtensionContext) {
  const output = vscode.window.createOutputChannel('PhD Research Agent');
  const disposable = vscode.commands.registerCommand('phdResearchAgent.start', async () => {
    const prompt = await vscode.window.showInputBox({
      title: 'PhD Research Agent',
      prompt: 'What would you like to research?',
      placeHolder: 'Ask a research question or enter a prompt'
    });

    if (!prompt) {
      return;
    }

    const [model] = await vscode.lm.selectChatModels({ vendor: 'copilot' });
    if (!model) {
      vscode.window.showErrorMessage('GitHub Copilot is not available. Install or enable GitHub Copilot, then try again.');
      return;
    }

    output.show(true);
    output.appendLine(`You: ${prompt}`);
    try {
      const response = await model.sendRequest([
        vscode.LanguageModelChatMessage.User(prompt)
      ]);
      let answer = '';
      for await (const chunk of response.text) {
        answer += chunk;
      }
      output.appendLine(`Agent: ${answer}`);
      output.appendLine('');
    } catch (error) {
      output.appendLine(`Agent error: ${String(error)}`);
      vscode.window.showErrorMessage('The PhD Research Agent could not contact GitHub Copilot.');
    }
  });

  const participant = vscode.chat.createChatParticipant(
    'phdResearchAgent.participant',
    async (request, chatContext, response, token) => {
      const copilotModels = await vscode.lm.selectChatModels({ vendor: 'copilot' });
      const claudeModel = copilotModels.find(m =>
        m.family.toLowerCase().includes('claude') || m.id.toLowerCase().includes('claude')
      );

      if (!claudeModel) {
        response.markdown(
          '_No Claude model is available from GitHub Copilot Chat right now, falling back to the model selected in the chat picker._\n\n'
        );
      }

      const model = claudeModel ?? request.model;

      try {
        const modelResponse = await model.sendRequest([
          vscode.LanguageModelChatMessage.User(request.prompt)
        ], {}, token);
        for await (const chunk of modelResponse.text) {
          response.markdown(chunk);
        }
      } catch (error) {
        response.markdown(`I could not contact ${model.name}: ${String(error)}`);
      }
    }
  );
  participant.iconPath = new vscode.ThemeIcon('beaker');

  context.subscriptions.push(disposable, participant, output);
}

export function deactivate() {}
