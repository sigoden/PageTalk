import TurndownService from 'turndown';

/**
 * URLs are the most expensive and least useful part of an extracted page: the
 * model cannot open them, and a single CDN image link can cost more tokens than
 * the paragraph around it. Links keep their anchor text, media keeps a bare
 * placeholder, and every URL is dropped before the text reaches the context
 * budget.
 */

const MAX_ALT_CHARS = 160;
const MEDIA_TAG_LIST = ['img', 'video', 'audio'];
const MEDIA_TAGS = new Set(MEDIA_TAG_LIST);
const FILE_NAME = /^\S+\.(?:jpe?g|png|gif|webp|avif|svg|mp4|webm|mov|mp3|m4a|wav|ogg)$/i;

function escapeAttribute(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function cleanAlt(alt: string | null): string {
  const text = (alt ?? '').replace(/\s+/g, ' ').trim();

  if (!text) return '';
  // CMS templates often copy the asset URL or file name into alt, which is
  // exactly the noise stripped everywhere else, so drop it instead of putting
  // it back.
  if (/^(?:https?:|data:|\/\/)/i.test(text)) return '';
  if (FILE_NAME.test(text)) return '';

  return text.length > MAX_ALT_CHARS ? `${text.slice(0, MAX_ALT_CHARS)}…` : text;
}

/** Lazy-loading placeholders lose their source in Readability, so keep only real images. */
function hasImageSource(node: Element): boolean {
  const src = node.getAttribute('src')?.trim() ?? '';
  const srcset = node.getAttribute('srcset')?.trim() ?? '';
  return src.length > 0 || srcset.length > 0;
}

function mediaPlaceholder(node: Element): string {
  const tag = node.nodeName.toLowerCase();
  if (!MEDIA_TAGS.has(tag)) return '';
  if (tag === 'img' && !hasImageSource(node)) return '';

  const alt = cleanAlt(node.getAttribute('alt'));
  return alt ? `<${tag} alt="${escapeAttribute(alt)}" />` : `<${tag} />`;
}

function linkText(content: string): string {
  return content
    .replace(/[ \t]+/g, ' ')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

const turndown = new TurndownService({
  headingStyle: 'atx',
  codeBlockStyle: 'fenced',
  bulletListMarker: '-',
});

turndown.addRule('linkText', {
  filter: 'a',
  replacement: (content) => linkText(content),
});

turndown.addRule('mediaPlaceholder', {
  filter: MEDIA_TAG_LIST,
  replacement: (_content, node) => mediaPlaceholder(node as Element),
});

/** Drops the blank lines left behind by removed media and other empty inline nodes. */
function tidy(markdown: string): string {
  const kept: string[] = [];
  let inFence = false;
  let blankRun = 0;

  for (const line of markdown.split('\n')) {
    if (/^\s*```/.test(line)) inFence = !inFence;

    if (!inFence && line.trim() === '') {
      blankRun += 1;
      if (blankRun > 1) continue;
    } else {
      blankRun = 0;
    }

    kept.push(line);
  }

  return kept.join('\n').trim();
}

export function htmlToMarkdown(html: string): string {
  if (!html.trim()) return '';
  return tidy(turndown.turndown(html));
}
