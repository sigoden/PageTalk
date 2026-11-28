import { browser } from 'wxt/browser';
import type { ExtractedPage, LoadedPage, PageInfo, TruncateResult } from './types';
import { sleep } from './utils';

const CONTENT_SCRIPT_FILE = '/content-scripts/content.js' as const;

async function sendToTab<T>(tabId: number, message: unknown): Promise<T> {
  return (await browser.tabs.sendMessage(tabId, message)) as T;
}

async function withContentScript<T>(tabId: number, message: unknown): Promise<T> {
  try {
    return await sendToTab<T>(tabId, message);
  } catch {
    await browser.scripting.executeScript({
      target: { tabId },
      files: [CONTENT_SCRIPT_FILE],
    });

    let lastError: unknown;
    for (let attempt = 0; attempt < 4; attempt += 1) {
      try {
        return await sendToTab<T>(tabId, message);
      } catch (error) {
        lastError = error;
        await sleep(80);
      }
    }
    throw lastError instanceof Error ? lastError : new Error('Content script did not respond');
  }
}

export async function getPageInfo(tabId: number): Promise<PageInfo> {
  return withContentScript<PageInfo>(tabId, { type: 'pagetalk:info' });
}

export async function getSelection(tabId: number): Promise<string> {
  const result = await withContentScript<{ selection: string }>(tabId, {
    type: 'pagetalk:selection',
  });
  return result.selection.trim();
}

export async function extractPage(tabId: number, maxChars: number): Promise<LoadedPage> {
  const page = await withContentScript<ExtractedPage>(tabId, { type: 'pagetalk:extract' });
  const truncated = truncateMarkdown(page.markdown, maxChars);

  return {
    docId: page.docId,
    url: page.url,
    title: page.title,
    selection: page.selection,
    markdown: truncated.text,
    chars: truncated.text.length,
    originalChars: truncated.originalChars,
    truncated: truncated.truncated,
  };
}

export function truncateMarkdown(markdown: string, maxChars: number): TruncateResult {
  if (markdown.length <= maxChars) {
    return { text: markdown, truncated: false, originalChars: markdown.length };
  }

  const headLength = Math.floor(maxChars * 0.6);
  const tailLength = Math.max(0, maxChars - headLength);
  const omitted = markdown.length - maxChars;

  return {
    text: `${markdown.slice(0, headLength)}\n\n[... ${omitted} characters omitted ...]\n\n${markdown.slice(-tailLength)}`,
    truncated: true,
    originalChars: markdown.length,
  };
}
