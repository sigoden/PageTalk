import { describe, expect, it } from 'vitest';
import { getBuiltinPrompts } from '../prompts';

describe('built-in prompts', () => {
  it('ships without template variables', () => {
    for (const language of ['en', 'zh'] as const) {
      for (const prompt of getBuiltinPrompts(language)) {
        expect(prompt.body).not.toContain('{{');
      }
    }
  });

  it('localizes names and bodies without changing ids or icons', () => {
    const enPrompts = getBuiltinPrompts('en');
    const zhPrompts = getBuiltinPrompts('zh');

    expect(enPrompts).toHaveLength(4);
    expect(enPrompts.map((prompt) => prompt.id)).toEqual(
      zhPrompts.map((prompt) => prompt.id),
    );
    expect(enPrompts.map((prompt) => prompt.icon)).toEqual(
      zhPrompts.map((prompt) => prompt.icon),
    );
    expect(enPrompts[0]!.name).toBe('Summarize');
    expect(zhPrompts[0]!.name).toBe('总结');
    expect(enPrompts[0]!.body).not.toBe(zhPrompts[0]!.body);
  });

  it('applies the disabled state by prompt id', () => {
    const disabled = getBuiltinPrompts('en', ['builtin:summarize']);
    expect(disabled[0]!.enabled).toBe(false);
    expect(disabled[1]!.enabled).toBe(true);
  });
});
