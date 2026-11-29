# PageTalk

AI chat in your browser's side panel, with the page you're reading as context.

Prompts are the shortcut layer: a built-in library you can edit, plus your own. The ten you use most sit on the welcome screen, one click from being sent with the page.

<img width="2549" height="1476" alt="PageTalk" src="https://github.com/user-attachments/assets/47cc82a3-01d1-4530-92a6-c7a669d63646" />

## Features

- **Page-aware chat.** Opening the panel reads the current page, converts it to Markdown, and shows a context card you can inspect, detach, or refresh.
- **Prompt shortcuts.** The welcome screen shows up to ten of the most-used active prompts as small badges. Click one to send it immediately with the current page.
- **Prompt library.** Built-in prompts for summarising, outlining, plain-language explanation, translation, critical reading, and forum viewpoints, plus unlimited user prompts. Every prompt can be enabled or disabled; your own prompts can also be edited or deleted.
- **Per-tab conversations.** Each tab keeps its own thread while the panel is open. Conversations survive closing and reopening the panel, but intentionally reset on navigation, reload, or tab close.
- **OpenAI-compatible providers.** Works with OpenAI, DeepSeek, OpenRouter, Ollama, or any custom endpoint that implements the OpenAI chat completions API. Local endpoints can run without an API key.
- **Markdown rendering.** Streaming answers render with GitHub-flavoured Markdown, tables, and code blocks.
- **English and Chinese UI.** UI copy and built-in prompts follow the browser language by default (English or Simplified Chinese) and can be switched in Settings. The model answers in the language of the latest message.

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
