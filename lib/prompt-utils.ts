import { getLanguage, tFor } from './i18n';
import type { Language, Library, Prompt } from './types';

export const USER_LIBRARY_ID = 'user';

export function getUserLibrary(language: Language = getLanguage()): Library {
  const t = tFor(language);
  return {
    id: USER_LIBRARY_ID,
    name: t('library.user.name'),
    description: t('library.user.description'),
    source: 'user',
  };
}

export function filterPrompts(prompts: Prompt[], query: string): Prompt[] {
  const needle = query.trim().toLowerCase();
  if (!needle) return prompts;
  return prompts.filter((prompt) => {
    const haystack = `${prompt.name} ${prompt.description}`.toLowerCase();
    return haystack.includes(needle);
  });
}

export function sortPrompts(
  prompts: Prompt[],
  usage: Record<string, number>,
  language: Language = getLanguage(),
): Prompt[] {
  const locale = language === 'zh' ? 'zh-CN' : 'en';
  return [...prompts].sort((a, b) => {
    const usageDelta = (usage[b.id] ?? 0) - (usage[a.id] ?? 0);
    if (usageDelta !== 0) return usageDelta;
    return a.name.localeCompare(b.name, locale);
  });
}

export function isPromptUsable(prompt: Prompt, disabledLibraries: string[]): boolean {
  return prompt.source === 'user' || !disabledLibraries.includes(prompt.libraryId);
}
