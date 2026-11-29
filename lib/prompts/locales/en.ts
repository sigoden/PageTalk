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
  {
    id: 'builtin:critical-read',
    name: 'Critical Read',
    icon: '🔍',
    body: 'Read the following web content critically. Identify its main claims, the evidence supporting them, any assumptions or bias, and which claims are unsupported. Base this only on the content itself.',
  },
  {
    id: 'builtin:viewpoints',
    name: 'Viewpoints',
    icon: '🗣️',
    body: 'Extract the viewpoints from the comments or forum discussion in the following page. Open with one sentence on what the debate is actually about, then group the comments by stance: for each group, name the position, give its strongest argument in a line or two, and note how other commenters push back. End with the points most people agree on and the claims that rest only on personal experience. If the page has no comments, say so and give the article\'s own stance instead.',
  },
];
