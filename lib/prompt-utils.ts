import { getLanguage } from './i18n';
import type { Language, Prompt } from './types';

export const WELCOME_PROMPT_LIMIT = 10;

export function filterPrompts(prompts: Prompt[], query: string): Prompt[] {
  const needle = query.trim().toLowerCase();
  if (!needle) return prompts;
  return prompts.filter((prompt) => prompt.name.toLowerCase().includes(needle));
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

export function selectWelcomePrompts(
  prompts: Prompt[],
  usage: Record<string, number>,
  language: Language = getLanguage(),
  limit: number = WELCOME_PROMPT_LIMIT,
): Prompt[] {
  return sortPrompts(
    prompts.filter((prompt) => prompt.enabled),
    usage,
    language,
  ).slice(0, limit);
}
