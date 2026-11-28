# PageTalk

PageTalk is a browser side panel AI chat that turns the current page into conversation context, with a built-in and user-editable prompt library.

The core idea: a prompt is not a hidden system message. It is a first-class shortcut you insert with `/name`, review, edit, and reuse.

## Features

- **Page-aware chat.** Opening the panel reads the current page, converts it to Markdown, and shows a context card you can inspect, detach, or refresh.
- **Slash prompts.** Type `/` in the composer to filter prompts by name or description and insert one with the keyboard. Chinese names work.
- **Prompt library.** Ten built-in prompts across three libraries (general reading, forum discussion, long reads), plus unlimited user prompts. Built-in libraries can be disabled. Built-in prompts can be duplicated and edited.
- **Per-tab conversations.** Each tab keeps its own thread while the panel is open. Conversations survive closing and reopening the panel, but intentionally reset on navigation, reload, or tab close.
- **OpenAI-compatible providers.** Works with OpenAI, DeepSeek, OpenRouter, Ollama, or any custom endpoint that implements the OpenAI chat completions API. Local endpoints can run without an API key.
- **Markdown rendering.** Streaming answers render with GitHub-flavoured Markdown, tables, and code blocks.
- **English and Chinese UI.** UI copy and built-in prompts follow the browser language by default (English or Simplified Chinese) and can be switched in Settings. The model answers in the language of the latest message.

## Testing

```bash
npm test        # Vitest: prompt utilities, truncation, and a mocked streaming transport
npm run build   # Production build
npm run smoke   # Playwright: real extension, mocked provider, page extraction, session lifecycle
```

The transport test starts a local OpenAI-compatible server, streams a mocked completion, and asserts that page context is injected only when an attachment ref is present.

The smoke test loads the built extension into Chromium, completes onboarding against a local mock provider, exercises the slash menu and prompt editor, and verifies page extraction, page-context injection, panel reopen restore, and page-reload clearing. It needs a Chromium-based browser that still honours `--load-extension` (Microsoft Edge works; branded Google Chrome may ignore it). Point `CHROME_PATH` at the executable and run headed mode if you want to watch it:

```bash
npm run build
CHROME_PATH="C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe" HEADED=1 npm run smoke
```

## Known limitations

- Chrome / Edge only. Firefox uses a different sidebar API.
- One active stream at a time. Switching tabs during generation aborts it.
- No conversation history UI and no cross-session persistence by design.
- Long pages are truncated, not summarized in chunks.
- No PDF, YouTube transcript, or site-specific extraction yet.
- Prompt import/export and sharing are not implemented.
