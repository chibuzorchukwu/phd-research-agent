import * as vscode from 'vscode';

const MEMORY_KEY = 'phdResearchAgent.memory';

function getMemory(context: vscode.ExtensionContext): string[] {
  return context.globalState.get<string[]>(MEMORY_KEY, []);
}

async function addMemory(context: vscode.ExtensionContext, fact: string): Promise<void> {
  const memory = getMemory(context);
  memory.push(fact);
  await context.globalState.update(MEMORY_KEY, memory);
}

async function clearMemory(context: vscode.ExtensionContext): Promise<void> {
  await context.globalState.update(MEMORY_KEY, []);
}

function findClaudeModel(
  models: ReadonlyArray<vscode.LanguageModelChat>
): vscode.LanguageModelChat | undefined {
  return models.find(m =>
    m.family.toLowerCase().includes('claude') || m.id.toLowerCase().includes('claude')
  );
}

function historyToMessages(
  history: ReadonlyArray<vscode.ChatRequestTurn | vscode.ChatResponseTurn>
): vscode.LanguageModelChatMessage[] {
  const messages: vscode.LanguageModelChatMessage[] = [];
  for (const turn of history) {
    if (turn instanceof vscode.ChatRequestTurn) {
      messages.push(vscode.LanguageModelChatMessage.User(turn.prompt));
    } else if (turn instanceof vscode.ChatResponseTurn) {
      const text = turn.response
        .map(part => (part instanceof vscode.ChatResponseMarkdownPart ? part.value.value : ''))
        .join('');
      if (text) {
        messages.push(vscode.LanguageModelChatMessage.Assistant(text));
      }
    }
  }
  return messages;
}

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

    const copilotModels = await vscode.lm.selectChatModels({ vendor: 'copilot' });
    const model = findClaudeModel(copilotModels) ?? copilotModels[0];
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
      if (request.command === 'remember') {
        const fact = request.prompt.trim();
        if (!fact) {
          response.markdown('Tell me what to remember, e.g. `@phd /remember I am working on chapter 3`.');
          return;
        }
        await addMemory(context, fact);
        response.markdown(`Saved to memory: _${fact}_`);
        return;
      }

      if (request.command === 'forget') {
        await clearMemory(context);
        response.markdown('Cleared all saved memory.');
        return;
      }

      const copilotModels = await vscode.lm.selectChatModels({ vendor: 'copilot' });
      const claudeModel = findClaudeModel(copilotModels);

      if (!claudeModel) {
        response.markdown(
          '_No Claude model is available from GitHub Copilot Chat right now, falling back to the model selected in the chat picker._\n\n'
        );
      }

      const model = claudeModel ?? request.model;

      const messages: vscode.LanguageModelChatMessage[] = [];
      const memory = getMemory(context);
      if (memory.length > 0) {
        messages.push(vscode.LanguageModelChatMessage.User(
          `Known context from previous sessions (use only if relevant):\n${memory.map(fact => `- ${fact}`).join('\n')}`
        ));
      }
      messages.push(...historyToMessages(chatContext.history));
      messages.push(vscode.LanguageModelChatMessage.User(request.prompt));

      try {
        const modelResponse = await model.sendRequest(messages, {}, token);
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
