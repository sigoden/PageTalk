import { afterEach, describe, expect, it, vi } from 'vitest';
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
});
