import type { BuiltinPromptSeed } from '../../types';

export const en: BuiltinPromptSeed[] = [
  {
    id: 'builtin:summarize',
    name: 'Summarize',
    icon: '📝',
    body: 'Please provide a concise summary of the following web content in two or three sentences, then list the key points as short bullets. One idea per bullet, no filler, no repetition.',
  },
  {
    id: 'builtin:outline',
    name: 'Outline',
    icon: '🗂️',
    body: 'Turn the following web content into a hierarchical outline. Use headings and nested bullets that mirror the page\'s own structure, keep each line to a short phrase, and leave out repetition and filler.',
  },
  {
    id: 'builtin:explain-simply',
    name: 'Explain Simply',
    icon: '💡',
    body: 'Explain the following web content in simple terms that anyone can understand.',
  },
  {
    id: 'builtin:translate',
    name: 'Translate',
    icon: '🌐',
    body: 'Translate the following web content into English. Keep the original structure, and leave names and code unchanged.',
  },
];
