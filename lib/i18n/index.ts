import type { Language, LanguagePreference } from '../types';
import { en, type MessageKey } from './locales/en';
import { zh } from './locales/zh';

export type { Language, LanguagePreference, MessageKey };

export type TParams = Record<string, string | number>;

const DICTIONARIES: Record<Language, Record<MessageKey, string>> = { en, zh };

let activeLanguage: Language;

function browserLanguage(): string {
  if (typeof navigator !== 'undefined' && navigator.language) {
    return navigator.language;
  }
  return 'en';
}

export function detectLanguage(): Language {
  return browserLanguage().toLowerCase().startsWith('zh') ? 'zh' : 'en';
}

export function resolveLanguage(preference: LanguagePreference): Language {
  if (preference === 'en' || preference === 'zh') return preference;
  return detectLanguage();
}

export function setLanguage(language: Language): void {
  activeLanguage = language;
  if (typeof document !== 'undefined') {
    document.documentElement.lang = language === 'zh' ? 'zh-CN' : 'en';
  }
}

export function getLanguage(): Language {
  return activeLanguage;
}

export function translate(
  language: Language,
  key: MessageKey,
  params?: TParams,
): string {
  const dictionary = DICTIONARIES[language] ?? DICTIONARIES.en;
  const template = dictionary[key] ?? DICTIONARIES.en[key];

  if (template === undefined) {
    console.warn(`[i18n] Missing message: ${key}`);
    return key;
  }

  if (!params) return template;

  return template.replace(
    /\{\{(\w+(?:\.\w+)*)\}\}|\{(\w+)\}/g,
    (match: string, variable: string | undefined, name: string | undefined) => {
      if (variable) return match;
      const value = name === undefined ? undefined : params[name];
      return value === undefined ? match : String(value);
    },
  );
}

export function t(key: MessageKey, params?: TParams): string {
  return translate(activeLanguage, key, params);
}

export function tFor(
  language: Language,
): (key: MessageKey, params?: TParams) => string {
  return (key, params) => translate(language, key, params);
}

activeLanguage = detectLanguage();
