import { tFor } from './i18n';
import type { Language, Library, Prompt } from './types';

const createdAt = 0;

export function getBuiltinLibraries(language: Language): Library[] {
  const t = tFor(language);

  return [
    {
      id: 'general',
      name: t('builtin.general.name'),
      description: t('builtin.general.description'),
      source: 'builtin',
    },
    {
      id: 'forum',
      name: t('builtin.forum.name'),
      description: t('builtin.forum.description'),
      source: 'builtin',
    },
    {
      id: 'longform',
      name: t('builtin.longform.name'),
      description: t('builtin.longform.description'),
      source: 'builtin',
    },
  ];
}

export function getBuiltinPrompts(language: Language): Prompt[] {
  const t = tFor(language);

  return [
    {
      id: 'builtin:general:quick-read',
      libraryId: 'general',
      name: t('builtin.quickRead.name'),
      icon: '⚡',
      description: t('builtin.quickRead.description'),
      source: 'builtin',
      createdAt,
      updatedAt: createdAt,
      body: t('builtin.quickRead.body'),
    },
    {
      id: 'builtin:general:explain',
      libraryId: 'general',
      name: t('builtin.explain.name'),
      icon: '💬',
      description: t('builtin.explain.description'),
      source: 'builtin',
      createdAt,
      updatedAt: createdAt,
      body: t('builtin.explain.body'),
    },
    {
      id: 'builtin:general:key-points',
      libraryId: 'general',
      name: t('builtin.keyPoints.name'),
      icon: '📌',
      description: t('builtin.keyPoints.description'),
      source: 'builtin',
      createdAt,
      updatedAt: createdAt,
      body: t('builtin.keyPoints.body'),
    },
    {
      id: 'builtin:general:translate',
      libraryId: 'general',
      name: t('builtin.translate.name'),
      icon: '🌐',
      description: t('builtin.translate.description'),
      source: 'builtin',
      createdAt,
      updatedAt: createdAt,
      body: t('builtin.translate.body'),
    },
    {
      id: 'builtin:forum:debate',
      libraryId: 'forum',
      name: t('builtin.debate.name'),
      icon: '⚔️',
      description: t('builtin.debate.description'),
      source: 'builtin',
      createdAt,
      updatedAt: createdAt,
      body: t('builtin.debate.body'),
    },
    {
      id: 'builtin:forum:best-replies',
      libraryId: 'forum',
      name: t('builtin.bestReplies.name'),
      icon: '💎',
      description: t('builtin.bestReplies.description'),
      source: 'builtin',
      createdAt,
      updatedAt: createdAt,
      body: t('builtin.bestReplies.body'),
    },
    {
      id: 'builtin:forum:draft-reply',
      libraryId: 'forum',
      name: t('builtin.draftReply.name'),
      icon: '✍️',
      description: t('builtin.draftReply.description'),
      source: 'builtin',
      createdAt,
      updatedAt: createdAt,
      body: t('builtin.draftReply.body'),
    },
    {
      id: 'builtin:longform:outline',
      libraryId: 'longform',
      name: t('builtin.outline.name'),
      icon: '🗂️',
      description: t('builtin.outline.description'),
      source: 'builtin',
      createdAt,
      updatedAt: createdAt,
      body: t('builtin.outline.body'),
    },
    {
      id: 'builtin:longform:fact-vs-opinion',
      libraryId: 'longform',
      name: t('builtin.factVsOpinion.name'),
      icon: '⚖️',
      description: t('builtin.factVsOpinion.description'),
      source: 'builtin',
      createdAt,
      updatedAt: createdAt,
      body: t('builtin.factVsOpinion.body'),
    },
    {
      id: 'builtin:longform:next-actions',
      libraryId: 'longform',
      name: t('builtin.nextActions.name'),
      icon: '✅',
      description: t('builtin.nextActions.description'),
      source: 'builtin',
      createdAt,
      updatedAt: createdAt,
      body: t('builtin.nextActions.body'),
    },
  ];
}
