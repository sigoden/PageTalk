import { afterEach, describe, expect, it, vi } from 'vitest';
import { getBuiltinLibraries, getBuiltinPrompts } from '../builtin';
import { detectLanguage, resolveLanguage, setLanguage, translate } from '../i18n';
import { en } from '../i18n/locales/en';
import { zh } from '../i18n/locales/zh';

afterEach(() => {
  vi.unstubAllGlobals();
  setLanguage('en');
});

describe('i18n', () => {
  it('keeps the English and Chinese dictionaries in sync', () => {
    expect(Object.keys(zh).sort()).toEqual(Object.keys(en).sort());
  });

  it('interpolates parameters for both languages', () => {
    expect(translate('en', 'drawer.usage', { count: 3 })).toBe('Used 3 times');
    expect(translate('zh', 'drawer.usage', { count: 3 })).toBe('用过 3 次');
    expect(translate('en', 'settings.temperature', { value: '0.4' })).toBe(
      'Temperature: 0.4',
    );
  });

  it('ships built-in prompts without template variables', () => {
    for (const language of ['en', 'zh'] as const) {
      for (const prompt of getBuiltinPrompts(language)) {
        expect(prompt.body).not.toContain('{{');
      }
    }
  });

  it('detects Chinese browsers and falls back to English', () => {
    vi.stubGlobal('navigator', { language: 'zh-CN' });
    expect(detectLanguage()).toBe('zh');
    expect(resolveLanguage('auto')).toBe('zh');

    vi.stubGlobal('navigator', { language: 'en-US' });
    expect(detectLanguage()).toBe('en');
    expect(resolveLanguage('auto')).toBe('en');
    expect(resolveLanguage('zh')).toBe('zh');
    expect(resolveLanguage('en')).toBe('en');
  });

  it('localizes built-in libraries and prompts without changing their structure', () => {
    const enLibraries = getBuiltinLibraries('en');
    const zhLibraries = getBuiltinLibraries('zh');
    expect(enLibraries.map((library) => library.id)).toEqual(
      zhLibraries.map((library) => library.id),
    );
    expect(enLibraries[0]!.name).toBe('General reading');
    expect(zhLibraries[0]!.name).toBe('通用阅读');

    const enPrompts = getBuiltinPrompts('en');
    const zhPrompts = getBuiltinPrompts('zh');
    expect(enPrompts.map((prompt) => prompt.id)).toEqual(
      zhPrompts.map((prompt) => prompt.id),
    );
    expect(enPrompts[0]!.name).not.toBe(zhPrompts[0]!.name);
    expect(enPrompts[0]!.icon).toBe(zhPrompts[0]!.icon);
  });
});
