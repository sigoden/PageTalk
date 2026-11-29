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
  {
    id: 'builtin:critical-read',
    name: '批判性阅读',
    icon: '🔍',
    body: '批判性地阅读以下网页内容：列出主要观点、支撑证据、隐含假设或偏向，以及哪些说法没有依据。只根据内容本身判断，不要联网核实。',
  },
  {
    id: 'builtin:viewpoints',
    name: '观点提炼',
    icon: '🗣️',
    body: '提炼以下页面中评论或论坛讨论的观点。先用一句话说清争论的焦点，再按立场分组：每组写明观点、最有力的论据，以及其他人的反驳。最后列出多数人认同的共识，以及哪些说法只靠个人经验支撑。如果页面没有评论，就说明这一点，改为总结文章本身的立场。',
  },
];
