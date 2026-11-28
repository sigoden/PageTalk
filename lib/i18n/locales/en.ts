export const en = {
  'app.starting': 'Starting…',

  'onboarding.tagline': 'Turn the current page into conversation context',
  'onboarding.step1': 'Open the side panel. The current page is read automatically.',
  'onboarding.step2.before': 'Type',
  'onboarding.step2.after':
    'to choose a built-in prompt and summarize, explain, or analyze a discussion in one click.',
  'onboarding.step3': 'Or write your own prompts and reuse them anytime.',
  'onboarding.persistKey':
    'Save the key in browser storage. Turn this off to keep it for this session only.',
  'onboarding.privacyTitle': 'Privacy',
  'onboarding.privacyBody':
    'Page content is sent to the model provider only when you attach it and send a message. The API key stays in the extension local storage and never passes through a PageTalk server.',
  'onboarding.start': 'Get started',
  'onboarding.footer':
    'Works with any OpenAI-compatible endpoint, including OpenAI, DeepSeek, OpenRouter, and Ollama.',
  'onboarding.errorBaseURL': 'Enter a Base URL',
  'onboarding.errorApiKey': 'Enter an API key',
  'onboarding.errorModelId': 'Enter a model ID',

  'workspace.loading': 'Reading the page…',
  'workspace.unsupported': 'This page cannot be read',

  'chat.newChat': 'New chat',
  'chat.promptLibrary': 'Prompt library',
  'chat.settings': 'Settings',
  'chat.notice.reloaded': 'Page re-read',
  'chat.notice.noSelection': 'No text selected',
  'chat.notice.selectionAttached': 'Selection attached — page content will not be sent',
  'chat.notice.selectionFailed': 'Could not read the selected text',
  'chat.notice.refreshFailed': 'Could not refresh the page. Message not sent.',
  'chat.notice.sendFailed': 'Failed to send',
  'chat.notice.retryFailed': 'Failed to retry',
  'chat.confirmBusy':
    'The answer is still generating. Clearing the chat will stop it. Continue?',
  'chat.confirmClear': 'Clear the current conversation? This cannot be undone.',
  'chat.attachment.page': 'Page content',
  'chat.attachment.selection': 'Selected text',

  'context.unreadTitle': 'Page content not read yet',
  'context.unsupportedTitle': 'This page cannot be read',
  'context.unreadHint': 'Auto-read is off, or this site is excluded. You can still chat.',
  'context.unsupportedHint':
    'Browser internal pages and restricted pages cannot be read. You can still chat.',
  'context.read': 'Read',
  'context.retry': 'Retry',
  'context.untitledPage': 'Current page',
  'context.truncated': 'Truncated',
  'context.attached': 'Attached',
  'context.detached': 'Not attached',
  'context.selectionOnly': 'Selection only — page content will not be sent',
  'context.attachPageTitle': 'Attach page content',
  'context.detachPageTitle': 'Remove page attachment',
  'context.attach': 'Attach',
  'context.attachedShort': 'Attached',
  'context.refreshTitle': 'Re-read page',
  'context.stale': 'The page has changed. The context may be out of date.',
  'context.refresh': 'Refresh',
  'context.collapsePreview': 'Hide what will be sent',
  'context.expandPreview': 'Show what will be sent',

  'message.copyTitle': 'Copy answer',
  'message.copied': 'Copied',
  'message.copy': 'Copy',
  'message.emptyTitle': 'Ask anything about this page',
  'message.emptyBefore': 'Type',
  'message.emptyAfter': 'to choose a prompt, or just start asking.',
  'message.preparing': 'Preparing an answer…',
  'message.noContent': 'No content returned',
  'message.thinking': 'Thinking…',
  'message.requestFailed': 'Request failed',
  'message.retry': 'Retry',
  'message.dismiss': 'Dismiss',

  'composer.placeholder': 'Type / to choose a prompt, or ask anything…',
  'composer.removeSelection': 'Remove selected text',
  'composer.attachSelectionTitle': 'Attach only the selected text instead of the full page',
  'composer.selection': 'Selection only',
  'composer.enterToSend': 'Enter to send',
  'composer.stopTitle': 'Stop generating',
  'composer.sendTitle': 'Send',

  'slash.matching': 'Matching “{query}”',
  'slash.choose': 'Choose a prompt',
  'slash.keyboard': '↑↓ select · Enter insert',
  'slash.noMatch': 'No matching prompts',
  'slash.create': 'Create a prompt',

  'drawer.title': 'Prompt library',
  'drawer.subtitle': 'Type / in the composer to use it',
  'drawer.close': 'Close',
  'drawer.new': 'New',
  'drawer.search': 'Search name or description',
  'drawer.tab.all': 'All',
  'drawer.tab.builtin': 'Built-in',
  'drawer.tab.mine': 'Mine',
  'drawer.noMatch': 'No matching prompts',
  'drawer.empty': 'Nothing here yet',
  'drawer.create': 'Create a prompt',
  'drawer.disabled': 'Disabled',
  'drawer.disableLibrary': 'Disable this library',
  'drawer.enableLibrary': 'Enable this library',
  'drawer.usage': 'Used {count} times',
  'drawer.usageOne': 'Used once',
  'drawer.editTitle': 'Edit',
  'drawer.deleteTitle': 'Delete',
  'drawer.deleteConfirm': 'Delete “{name}”?',
  'drawer.copy': 'Copy',
  'drawer.copyTitle': 'Duplicate to my prompts',
  'drawer.copyName': '{name} copy',

  'editor.back': 'Back',
  'editor.newTitle': 'New prompt',
  'editor.editTitle': 'Edit prompt',
  'editor.subtitle': 'Use /name in the composer to insert it quickly',
  'editor.save': 'Save',
  'editor.icon': 'Icon',
  'editor.name': 'Name',
  'editor.namePlaceholder': 'For example: Quick read',
  'editor.duplicate':
    'A prompt with this name already exists. The library name will distinguish them after saving.',
  'editor.description': 'Description',
  'editor.descriptionPlaceholder': 'One sentence about what this prompt does',
  'editor.body': 'Body',
  'editor.bodyPlaceholder':
    'Describe what the model should do and how to structure the output. Page content and any selection are attached from the chat panel; the body is sent as written, without variables.',
  'editor.errorName': 'Enter a prompt name',
  'editor.errorNameSlash':
    'The name cannot contain “/” because it conflicts with commands',
  'editor.errorBody': 'Enter the prompt body',
  'editor.cancel': 'Cancel',
  'editor.savePrompt': 'Save prompt',

  'settings.title': 'Settings',
  'settings.subtitle': 'Model, context, and privacy',
  'settings.section.model': 'Model',
  'settings.section.chat': 'Chat',
  'settings.section.context': 'Context',
  'settings.section.language': 'Language',
  'settings.language': 'Language',
  'settings.languageAuto': 'Auto (follow browser)',
  'settings.languageZh': '简体中文',
  'settings.languageEn': 'English',
  'settings.languageHint':
    'Only English and Simplified Chinese are supported. Changes apply after saving.',
  'settings.persistKey': 'Save API key locally',
  'settings.persistKeyHint':
    'When off, the key is kept only for this panel session and is lost when the browser restarts.',
  'settings.autoRead': 'Read the page when the panel opens',
  'settings.autoReadHint': 'Content is sent with a message only when it is attached.',
  'settings.clickToSend': 'Send immediately after choosing a prompt',
  'settings.clickToSendHint':
    'Off by default so you can add your own question first.',
  'settings.temperature': 'Temperature: {value}',
  'settings.maxChars': 'Page limit (characters)',
  'settings.maxCharsHint':
    'Content beyond the limit keeps the beginning and end, with a truncation marker. Range {min} - {max}.',
  'settings.excluded': 'Sites not read automatically',
  'settings.excludedHint': 'One domain per line, exact match only.',
  'settings.cancel': 'Cancel',
  'settings.save': 'Save settings',
  'settings.close': 'Close',

  'provider.provider': 'Provider',
  'provider.baseURL': 'Base URL',
  'provider.apiKey': 'API Key',
  'provider.modelId': 'Model ID',
  'provider.modelPlaceholder': 'Enter or fetch a model list',
  'provider.fetching': 'Fetching…',
  'provider.fetchModels': 'Fetch models',
  'provider.connected': 'Connected. Available models: {count}.',
  'provider.connectionFailed': 'Connection failed',

  'errors.readPageFailed': 'Failed to read the page',
  'errors.missingBaseURL': 'Enter a Base URL first',
  'errors.requestFailed': 'Request failed: {status} {statusText}',
  'errors.emptyModelList':
    'The endpoint returned no models. Enter a model ID manually.',
  'errors.missingApiKey': 'Missing API key. Add it in Settings.',
  'errors.missingModelId': 'Missing model ID. Choose a model in Settings.',

  'common.chars': '{value} chars',
  'common.noDescription': 'No description',

  'library.user.name': 'My prompts',
  'library.user.description': 'Prompts you created and saved.',

  'builtin.general.name': 'General reading',
  'builtin.general.description':
    'Summarize, explain, translate, and extract key points from any page.',
  'builtin.forum.name': 'Forum discussion',
  'builtin.forum.description':
    'Understand what the comments are arguing about and find the genuinely useful replies.',
  'builtin.longform.name': 'Long reads',
  'builtin.longform.description':
    'Break down long articles, separate facts from opinions, and extract action items.',

  'builtin.quickRead.name': 'Should I read it?',
  'builtin.quickRead.description':
    'Decide whether the page is worth reading and give three key points.',
  'builtin.quickRead.body': `Read the page and answer in English:

1. One-sentence verdict: is this page worth reading closely? Why?
2. Three core points, each under 20 words.
3. One blind spot, missing perspective, or unstated assumption.`,

  'builtin.explain.name': 'Explain it to me',
  'builtin.explain.description':
    'Explain the whole page in plain language, keeping technical terms with notes.',
  'builtin.explain.body': `Explain this page in language a high-school student can understand:

- Start with one sentence that says what it is about.
- Then expand in 3-5 points.
- Keep key terms and add a short explanation in parentheses after each.
- For abstract ideas, give an everyday example.`,

  'builtin.keyPoints.name': 'Extract key points',
  'builtin.keyPoints.description': 'Organize the page into a clear, hierarchical list.',
  'builtin.keyPoints.body': `Turn the page into a hierarchical list of key points:

- No more than 5 top-level points.
- Each point has at most 3 sub-points.
- Keep each point under 20 words.
- Do not add information that is not in the page.`,

  'builtin.translate.name': 'Translate and keep terms',
  'builtin.translate.description':
    'Translate following the original structure, with bilingual technical terms.',
  'builtin.translate.body': `Translate the core content of the page into English:

- Translate paragraph by paragraph following the original structure; do not translate word for word.
- Keep technical terms in their original form and add a short English explanation in parentheses if needed.
- At the end, list 5 key terms in both languages.`,

  'builtin.debate.name': 'What are they arguing about?',
  'builtin.debate.description':
    'Break down camps, arguments, and the main points of disagreement.',
  'builtin.debate.body': `This is a forum or discussion page. Analyze it in English:

1. What is the core question being discussed?
2. How many camps are there? What are the core arguments of each?
3. What is the most contested point?
4. Which side has the stronger case? Explain why.`,

  'builtin.bestReplies.name': 'Only high-value replies',
  'builtin.bestReplies.description': 'Pick the 3 replies that actually carry information.',
  'builtin.bestReplies.body': `Pick the 3 replies with the most useful information from the discussion:

- Quote or summarize the reply.
- Explain why it is valuable (new facts, a key rebuttal, first-hand experience, etc.).
- Ignore pure emotional reactions and repeated points.`,

  'builtin.draftReply.name': 'Help me reply',
  'builtin.draftReply.description':
    'Write a measured, reasoned reply based on the discussion.',
  'builtin.draftReply.body': `Based on the current discussion, write a reply for me:

- State the position first, then give 1-2 concrete reasons.
- Keep the tone measured and focused on the issue, without sarcasm.
- Keep it under 150 words.
- If the same view is already in the discussion, point it out and add a new angle.`,

  'builtin.outline.name': 'Structured outline',
  'builtin.outline.description':
    'Generate a hierarchical outline that follows the original logic.',
  'builtin.outline.body': `Generate a hierarchical outline of the page:

- Organize it by the page's logic, not by the order in which things happen to appear.
- Summarize each section in one sentence.
- Mark the author's emphasis and the approximate share of the page.`,

  'builtin.factVsOpinion.name': 'Facts vs. opinions',
  'builtin.factVsOpinion.description':
    "Separate verifiable facts, the author's opinions, and questionable claims.",
  'builtin.factVsOpinion.body': `Analyze the page and output three columns in English:

1. Verifiable facts (data, events, quotes)
2. The author's opinions and judgments
3. Questionable or unsupported claims

Cite the source text for each item. If the page is mostly opinion, say so directly.`,

  'builtin.nextActions.name': 'What to do after reading',
  'builtin.nextActions.description':
    'Extract action items, open questions, and conclusions worth remembering.',
  'builtin.nextActions.body': `What should I do after reading this page? List in English:

- Concrete action items (if any)
- Questions that need further verification
- 1-2 conclusions worth remembering

If there is nothing to do, say so directly. Do not invent tasks.`,

  'error.title': 'PageTalk ran into a problem',
  'error.reload': 'Reload panel',
} as const;

export type MessageKey = keyof typeof en;
