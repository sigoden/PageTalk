import { htmlToMarkdown } from './markdown';

export type ExtractedContent = {
  markdown: string;
  title?: string;
  byline?: string;
  excerpt?: string;
};

/**
 * The page body is converted as-is: selecting an "article" with Readability
 * loses every parallel block that does not live inside the winning subtree
 * (comment threads, forums, Q&A pages), and no heuristic can guarantee it will
 * not miss one. Instead, only elements that cannot carry readable content are
 * removed before conversion.
 */

const DROP_SELECTOR = [
  'script',
  'style',
  'noscript',
  'template',
  'svg',
  'canvas',
  'iframe',
  'form',
  'button',
  'input',
  'select',
  'textarea',
  'nav',
  'aside',
  'body > header',
  'body > footer',
  '[hidden]',
  '[aria-hidden="true"]',
  '[role="navigation"]',
  '[role="banner"]',
  '[role="contentinfo"]',
  '[role="dialog"]',
].join(',');

function normalizeText(value: string | null | undefined): string {
  return (value ?? '').replace(/[\s\u00a0]+/g, ' ').trim();
}

function bodyMarkdown(doc: Document): string {
  const clone = doc.cloneNode(true) as Document;
  for (const node of clone.querySelectorAll(DROP_SELECTOR)) node.remove();
  return htmlToMarkdown(clone.body?.innerHTML ?? '');
}

export function extractContent(doc: Document): ExtractedContent {
  let markdown = '';

  try {
    markdown = bodyMarkdown(doc);
  } catch {
    markdown = '';
  }

  if (!markdown.trim()) {
    markdown = normalizeText(doc.body?.innerText);
  }

  return { markdown, title: doc.title || undefined };
}
