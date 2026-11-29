# PageTalk

AI chat in your browser's side panel, with the page you're reading as context.

Prompts are the shortcut layer: a built-in library you can edit, plus your own. The ten you use most sit on the welcome screen, one click from being sent with the page.

<img width="2309" height="1485" alt="PageTalk" src="https://github.com/user-attachments/assets/cb1c9198-026a-4403-b4c1-927b5b897f20" />

## Features

- 📄 **Page-aware chat.** Opening the panel reads the current page, converts it to Markdown, and shows a context card you can inspect, detach, or refresh.
- ⚡ **Prompt shortcuts.** The welcome screen shows up to ten of your most-used active prompts. Click one to send it with the page.
- 📚 **Prompt library.** Six built-in prompts (summarize, outline, explain simply, translate, critical read, viewpoints) plus unlimited prompts of your own. Enable or disable any prompt; edit or delete your own.
- 🧵 **Per-tab conversations.** Each tab has its own thread. Conversations survive closing and reopening the panel, but reset on navigation, reload, or tab close.
- 🔌 **OpenAI-compatible providers.** Works with OpenAI, DeepSeek, OpenRouter, Ollama, or any compatible endpoint. Local endpoints can run without an API key.
- 📝 **Markdown rendering.** Streaming answers render with GitHub-flavoured Markdown, tables, and code blocks.
- 🌐 **English and Chinese UI.** UI copy and built-in prompts follow the browser language and can be switched in Settings. The model replies in the language of your latest message.

## Development

### Setup

Requires Node.js 20.12 or newer.

```bash
npm install      # also runs `wxt prepare`
npm run dev      # WXT dev server, writes to .output/chrome-mv3-dev
```

Load the extension once in a Chromium browser: open `chrome://extensions`, enable Developer mode, choose **Load unpacked**, and point it at `.output/chrome-mv3-dev` (or `.output/chrome-mv3` for a production build). WXT reloads the extension on rebuild; reload the tab to pick up content-script changes.

### Scripts

| Command | Purpose |
| --- | --- |
| `npm run dev` | Development build with hot reload |
| `npm run build` | Production build in `.output/chrome-mv3` |
| `npm run zip` | Package the production build for the store |
| `npm test` | Unit tests (Vitest) |
| `npm run smoke` | End-to-end smoke test against a real extension load |

## Known limitations

- Chrome / Edge only. Firefox uses a different sidebar API.
- One active stream at a time. Switching tabs during generation aborts it.
- No conversation history UI and no cross-session persistence by design.
- Long pages are truncated, not summarized in chunks.
- No PDF, YouTube transcript, or site-specific extraction yet.
