# Project Notes for Claude

This repository is a TypeScript VS Code extension for a PhD research agent.

- Source code is under `src/`.
- Compile with `npm run compile`.
- Start the Extension Development Host with the `Run Extension` launch configuration.
- The extension contributes the `@phd` Chat Participant and uses the VS Code language-model API.
- The `@phd` participant carries conversation history: on every request it converts `chatContext.history` into `LanguageModelChatMessage`s (see `historyToMessages` in `src/extension.ts`) and prepends them before the current prompt, so it has context within a single chat session.
- The participant also has cross-session memory: `@phd /remember <fact>` appends a string to `context.globalState` under the `phdResearchAgent.memory` key, and every subsequent request (in any session) injects the stored facts as leading context. `@phd /forget` clears it. This is intentionally simple flat-file/state storage, not a vector store or summarizer — don't add one unless asked.
- Do not commit API keys or other secrets.
- Preserve existing extension behavior unless a change is requested.
- `.claude/commands/phd.md` mirrors the `.github/agents/phd-research-agent.agent.md` persona as a Claude Code slash command (`/phd <request>`) for one-off use within an existing session, so the same PhD research agent persona is usable directly in Claude Code without requiring a GitHub Copilot subscription.
- `.claude/agents/phd-research-agent.md` mirrors the same persona as a whole-session Claude Code agent — run `claude --agent phd-research-agent` to start a session that behaves as the PhD research agent throughout, closer to selecting a Copilot custom agent mode. Keep all three personas in sync if one is edited.
- Project-scoped agents are only discovered when `claude` is launched with this project's root as its working directory. Run `cd` into this repo before `claude --agent phd-research-agent`, or it won't appear in the available agents list.
- `~/.claude/agents/phd-research-agent.md` is a user-level copy of `.claude/agents/phd-research-agent.md`, added so `claude --agent phd-research-agent` also works from outside this repo. It lives outside the repo (not committed here) — when the project copy is edited, copy the update to the global path too so the two don't drift.
