import TurndownService from 'turndown';

/**
 * URLs are the most expensive and least useful part of an extracted page: the
 * model cannot open them, and a single CDN image link can cost more tokens than
 * the paragraph around it. Links keep their anchor text, media keeps a bare
 * placeholder, and every URL is dropped before the text reaches the context
 * budget.
 */

const MAX_ALT_CHARS = 160;
const MEDIA_TAG_LIST: (keyof HTMLElementTagNameMap)[] = ['img', 'video', 'audio'];
const MEDIA_TAGS = new Set<string>(MEDIA_TAG_LIST);
const FILE_NAME = /^\S+\.(?:jpe?g|png|gif|webp|avif|svg|mp4|webm|mov|mp3|m4a|wav|ogg)$/i;
/** Spacer and tracking pixels announce themselves through tiny width/height attributes. */
const SPACER_MAX_SIZE = 2;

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

function isSpacerImage(node: Element): boolean {
  return ['width', 'height'].some((name) => {
    const raw = node.getAttribute(name)?.trim() ?? '';
    if (!raw) return false;
    const size = Number.parseInt(raw, 10);
    return Number.isFinite(size) && size <= SPACER_MAX_SIZE;
  });
}

function mediaPlaceholder(node: Element): string {
  const tag = node.nodeName.toLowerCase();
  if (!MEDIA_TAGS.has(tag)) return '';
  if (tag === 'img' && (!hasImageSource(node) || isSpacerImage(node))) return '';

  const alt = cleanAlt(node.getAttribute('alt'));
  return alt ? `<${tag} alt="${escapeAttribute(alt)}" />` : `<${tag} />`;
}

function linkText(content: string): string {
  return content
    .replace(/[ \t]+/g, ' ')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

/** GFM tables are single-line cells, so nested blocks are flattened. */
function tableCellText(service: TurndownService, cell: Element): string {
  return service
    .turndown(cell.innerHTML)
    .replace(/\s*\n+\s*/g, ' ')
    .replace(/\|/g, '\\|')
    .trim();
}

function tableToMarkdown(service: TurndownService, node: Element): string {
  const rows = Array.from((node as HTMLTableElement).rows ?? []);
  const values = rows
    .map((row) => Array.from(row.cells ?? []).map((cell) => tableCellText(service, cell)))
    .filter((cells) => cells.length > 0);

  const header = values.shift();
  if (!header || header.length === 0) return '';

  const columns = header.length;
  const line = (cells: string[]) =>
    `| ${Array.from({ length: columns }, (_, index) => cells[index] ?? '').join(' | ')} |`;

  return [
    line(header),
    line(Array.from({ length: columns }, () => '---')),
    ...values.map(line),
  ].join('\n');
}

const turndown = new TurndownService({
  headingStyle: 'atx',
  codeBlockStyle: 'fenced',
  bulletListMarker: '-',
});

/** Layout tables (HN and friends) must not become GFM, or the page turns into pipes. */
function isDataTable(node: Element): boolean {
  // domino returns undefined rather than null when nothing matches.
  return Boolean(node.querySelector('th, thead, caption'));
}

turndown.addRule('linkText', {
  filter: 'a',
  replacement: (content) => linkText(content),
});

turndown.addRule('mediaPlaceholder', {
  filter: MEDIA_TAG_LIST,
  replacement: (_content, node) => mediaPlaceholder(node as Element),
});

turndown.addRule('table', {
  filter: 'table',
  replacement: (content, node) =>
    isDataTable(node as Element) ? tableToMarkdown(turndown, node as Element) : content,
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
