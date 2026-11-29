import type { BuiltinPromptSeed } from '../../types';

export const zh: BuiltinPromptSeed[] = [
  {
    id: 'builtin:summarize',
    name: '总结',
    icon: '📝',
    body: '请用两三句话对以下网页内容做简明总结，再用要点列表列出关键信息；每条只讲一个观点，不要空话和重复。',
  },
  {
    id: 'builtin:outline',
    name: '大纲',
    icon: '🗂️',
    body: '把以下网页内容整理成层级大纲：用标题和嵌套列表还原原文结构，每行只写一个短语，去掉重复和空话。',
  },
  {
    id: 'builtin:explain-simply',
    name: '简单解释',
    icon: '💡',
    body: '用任何人都能听懂的方式解释以下网页内容。',
  },
  {
    id: 'builtin:translate',
    name: '翻译',
    icon: '🌐',
    body: '把以下网页内容翻译成中文，保留原有结构，人名和代码不要翻译。',
  },
];
