import { extractContent } from '../lib/extract-html';

const READY_FLAG = '__pagetalkContentScriptReady';
const DOC_ID = '__pagetalkDocId';

type GlobalWithFlags = typeof globalThis & {
  [READY_FLAG]?: boolean;
  [DOC_ID]?: string;
};

function readPage(docId: string) {
  const selection = window.getSelection()?.toString() ?? '';
  let markdown = '';
  let title = document.title;
  let byline: string | undefined;
  let excerpt: string | undefined;

  try {
    const extracted = extractContent(document);
    markdown = extracted.markdown || (document.body?.innerText?.trim() ?? '');
    title = extracted.title || title;
    byline = extracted.byline;
    excerpt = extracted.excerpt;
  } catch {
    // Fall back to plain text below.
    markdown = document.body?.innerText?.trim() ?? '';
  }

  return {
    docId,
    url: location.href,
    title,
    selection,
    markdown,
    byline,
    excerpt,
  };
}

export default defineContentScript({
  matches: ['http://*/*', 'https://*/*'],
  registration: 'runtime',
  runAt: 'document_idle',
  main() {
    const scope = globalThis as GlobalWithFlags;
    if (scope[READY_FLAG]) return;
    scope[READY_FLAG] = true;

    const docId = (scope[DOC_ID] ??= crypto.randomUUID());

    browser.runtime.onMessage.addListener((message, _sender, sendResponse) => {
      const type = (message as { type?: string } | null)?.type;

      if (type === 'pagetalk:info') {
        sendResponse({ docId, url: location.href, title: document.title });
        return;
      }

      if (type === 'pagetalk:selection') {
        sendResponse({ selection: window.getSelection()?.toString() ?? '' });
        return;
      }

      if (type === 'pagetalk:extract') {
        sendResponse(readPage(docId));
        return;
      }
    });
  },
});
