import type { BuiltinPromptSeed, Language, Prompt } from '../types';
import { en } from './locales/en';
import { zh } from './locales/zh';

const PROMPTS = { en, zh } satisfies Record<Language, BuiltinPromptSeed[]>;
const createdAt = 0;

export function getBuiltinPrompts(
  language: Language,
  disabledPrompts: string[] = [],
): Prompt[] {
  return PROMPTS[language].map((seed) => ({
    ...seed,
    source: 'builtin',
    enabled: !disabledPrompts.includes(seed.id),
    createdAt,
    updatedAt: createdAt,
  }));
}
