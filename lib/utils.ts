import clsx, { type ClassValue } from 'clsx';
import { getLanguage, translate, type Language } from './i18n';

export function cn(...inputs: ClassValue[]): string {
  return clsx(inputs);
}

export function formatChars(
  chars: number,
  language: Language = getLanguage(),
): string {
  const value = chars < 1000 ? String(chars) : `${(chars / 1000).toFixed(1)}k`;
  return translate(language, 'common.chars', { value });
}

export function hostnameOf(url: string): string {
  try {
    return new URL(url).hostname;
  } catch {
    return '';
  }
}

export function isRestrictedUrl(url: string): boolean {
  if (!url) return true;
  return (
    url.startsWith('chrome://') ||
    url.startsWith('chrome-extension://') ||
    url.startsWith('edge://') ||
    url.startsWith('about:') ||
    url.startsWith('view-source:') ||
    url.startsWith('devtools://') ||
    url.startsWith('https://chrome.google.com/webstore') ||
    url.startsWith('https://chromewebstore.google.com')
  );
}

export function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => {
    setTimeout(resolve, ms);
  });
}

export function truncateOneLine(text: string, maxLength: number): string {
  const clean = text.replace(/\s+/g, ' ').trim();
  if (clean.length <= maxLength) return clean;
  return `${clean.slice(0, maxLength - 1)}…`;
}

export function createId(prefix: string): string {
  return `${prefix}:${crypto.randomUUID()}`;
}
