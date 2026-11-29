import { describe, expect, it } from 'vitest';
import { truncateMarkdown } from '../extract';
import { filterPrompts, selectWelcomePrompts } from '../prompt-utils';
import type { Prompt } from '../types';
import { formatChars, isRestrictedUrl, truncateOneLine } from '../utils';

function prompt(overrides: Partial<Prompt>): Prompt {
  return {
    id: 'p1',
    name: 'Quick read',
    icon: '⚡',
    body: 'Summarize.',
    source: 'builtin',
    enabled: true,
    createdAt: 0,
    updatedAt: 0,
    ...overrides,
  };
}

describe('truncateMarkdown', () => {
  it('keeps short content unchanged', () => {
    const result = truncateMarkdown('hello world', 100);
    expect(result).toEqual({ text: 'hello world', truncated: false, originalChars: 11 });
  });

  it('keeps head and tail and reports omission', () => {
    const content = 'a'.repeat(600) + 'b'.repeat(600);
    const result = truncateMarkdown(content, 400);

    expect(result.truncated).toBe(true);
    expect(result.originalChars).toBe(1200);
    expect(result.text).toContain('characters omitted');
    expect(result.text.startsWith('a')).toBe(true);
    expect(result.text.endsWith('b')).toBe(true);
    expect(result.text.length).toBeLessThanOrEqual(400 + 60);
  });
});

describe('filterPrompts', () => {
  const prompts = [
    prompt({ id: 'a', name: '速读判断' }),
    prompt({ id: 'b', name: '论坛总结' }),
  ];

  it('returns everything for an empty query', () => {
    expect(filterPrompts(prompts, ' ')).toHaveLength(2);
  });

  it('matches names case-insensitively', () => {
    expect(filterPrompts(prompts, '论坛').map((item) => item.id)).toEqual(['b']);
    expect(filterPrompts(prompts, '速读').map((item) => item.id)).toEqual(['a']);
  });

  it('returns an empty list when nothing matches', () => {
    expect(filterPrompts(prompts, 'zzz')).toHaveLength(0);
  });
});

describe('selectWelcomePrompts', () => {
  it('keeps only enabled prompts', () => {
    const prompts = [
      prompt({ id: 'a', name: 'Active', enabled: true }),
      prompt({ id: 'b', name: 'Inactive', enabled: false }),
    ];
    expect(selectWelcomePrompts(prompts, {}).map((item) => item.id)).toEqual(['a']);
  });

  it('orders by usage and caps the result at ten', () => {
    const prompts = Array.from({ length: 12 }, (_, index) =>
      prompt({ id: `p${index}`, name: `Prompt ${index}` }),
    );
    const usage = {
      p0: 1,
      p1: 12,
      p2: 3,
      p3: 4,
      p4: 2,
      p5: 0,
      p6: 6,
      p7: 11,
      p8: 10,
      p9: 9,
      p10: 8,
      p11: 7,
    };

    const selected = selectWelcomePrompts(prompts, usage);
    expect(selected).toHaveLength(10);
    expect(selected.map((item) => item.id)).toEqual([
      'p1',
      'p7',
      'p8',
      'p9',
      'p10',
      'p11',
      'p6',
      'p3',
      'p2',
      'p4',
    ]);
  });
});

describe('formatChars', () => {
  it('uses plain characters below one thousand', () => {
    expect(formatChars(999, 'en')).toBe('999 chars');
  });

  it('uses k above one thousand', () => {
    expect(formatChars(12400, 'en')).toBe('12.4k chars');
  });

  it('uses Chinese units when the language is zh', () => {
    expect(formatChars(999, 'zh')).toBe('999 字');
    expect(formatChars(12400, 'zh')).toBe('12.4k 字');
  });
});

describe('isRestrictedUrl', () => {
  it('blocks browser internal pages', () => {
    expect(isRestrictedUrl('chrome://newtab')).toBe(true);
    expect(isRestrictedUrl('edge://settings')).toBe(true);
    expect(isRestrictedUrl('about:blank')).toBe(true);
  });

  it('allows regular pages', () => {
    expect(isRestrictedUrl('https://example.com/article')).toBe(false);
  });
});

describe('truncateOneLine', () => {
  it('collapses whitespace and shortens long text', () => {
    expect(truncateOneLine('a\n\n b   c', 20)).toBe('a b c');
    expect(truncateOneLine('abcdef', 4)).toBe('abc…');
  });
});
