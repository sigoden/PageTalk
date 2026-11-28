import { useEffect, useMemo, useState } from 'react';
import type { Library, Prompt, PromptSource } from '../../../lib/types';
import { filterPrompts } from '../../../lib/prompt-utils';
import { cn } from '../../../lib/utils';
import { useT } from '../hooks/useT';
import { ghostButtonClass, iconButtonClass, inputClass, primaryButtonClass } from '../lib/ui';
import PromptEditor from './PromptEditor';
import {
  BookIcon,
  ChevronLeftIcon,
  PlusIcon,
  SearchIcon,
  SettingsIcon,
  TrashIcon,
  XIcon,
} from './icons';

type EditorState = {
  initial: Prompt | null;
  isNew: boolean;
};

type Props = {
  open: boolean;
  onClose: () => void;
  prompts: Prompt[];
  libraries: Library[];
  disabledLibraries: string[];
  usage: Record<string, number>;
  onUse: (prompt: Prompt) => void;
  onToggleLibrary: (id: string) => void;
  onSavePrompt: (prompt: Prompt) => void;
  onDeletePrompt: (id: string) => void;
};

type Tab = 'all' | 'builtin' | 'mine';

export default function PromptDrawer({
  open,
  onClose,
  prompts,
  libraries,
  disabledLibraries,
  usage,
  onUse,
  onToggleLibrary,
  onSavePrompt,
  onDeletePrompt,
}: Props) {
  const { t } = useT();
  const [tab, setTab] = useState<Tab>('all');
  const [query, setQuery] = useState('');
  const [editor, setEditor] = useState<EditorState | null>(null);

  useEffect(() => {
    if (!open) return;
    const handler = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      if (editor) {
        setEditor(null);
      } else {
        onClose();
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [open, editor, onClose]);

  const visible = useMemo(() => {
    const byTab = prompts.filter((prompt) => {
      if (tab === 'builtin') return prompt.source === 'builtin';
      if (tab === 'mine') return prompt.source === 'user';
      return true;
    });
    return filterPrompts(byTab, query);
  }, [prompts, tab, query]);

  const grouped = useMemo(() => {
    return libraries
      .map((library) => ({
        library,
        prompts: visible.filter((prompt) => prompt.libraryId === library.id),
      }))
      .filter((group) => group.prompts.length > 0);
  }, [libraries, visible]);

  if (!open) return null;

  const handleUse = (prompt: Prompt) => {
    onUse(prompt);
    onClose();
  };

  const handleClose = () => {
    setEditor(null);
    onClose();
  };

  const handleSave = (prompt: Prompt) => {
    onSavePrompt(prompt);
    setEditor(null);
    setTab('mine');
  };

  if (editor) {
    return (
      <div className="fixed inset-0 z-30 flex flex-col bg-white dark:bg-zinc-950">
        <PromptEditor
          initial={editor.initial}
          isNew={editor.isNew}
          existingPrompts={prompts}
          onSave={handleSave}
          onCancel={() => setEditor(null)}
        />
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-30 flex flex-col bg-white dark:bg-zinc-950">
      <div className="flex items-center gap-2 border-b border-zinc-200 px-3 py-2.5 dark:border-zinc-800">
        <button
          type="button"
          className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-zinc-500 transition hover:bg-zinc-100 hover:text-zinc-900 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
          onClick={handleClose}
          title={t('drawer.close')}
        >
          <ChevronLeftIcon className="h-4 w-4" />
        </button>
        <div className="min-w-0 flex-1">
          <div className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
            {t('drawer.title')}
          </div>
          <div className="text-[11px] text-zinc-500">{t('drawer.subtitle')}</div>
        </div>
        <button
          type="button"
          className={primaryButtonClass}
          onClick={() => setEditor({ initial: null, isNew: true })}
        >
          <PlusIcon className="h-3.5 w-3.5" />
          {t('drawer.new')}
        </button>
      </div>

      <div className="border-b border-zinc-200 px-3 py-2 dark:border-zinc-800">
        <div className="relative">
          <SearchIcon className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-zinc-400" />
          <input
            className={`${inputClass} pl-8`}
            value={query}
            placeholder={t('drawer.search')}
            onChange={(event) => setQuery(event.target.value)}
          />
          {query && (
            <button
              type="button"
              className="absolute top-1/2 right-2 -translate-y-1/2 rounded p-0.5 text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200"
              onClick={() => setQuery('')}
            >
              <XIcon className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        <div className="mt-2 flex gap-1">
          {(
            [
              ['all', t('drawer.tab.all')],
              ['builtin', t('drawer.tab.builtin')],
              ['mine', t('drawer.tab.mine')],
            ] as Array<[Tab, string]>
          ).map(([value, label]) => (
            <button
              key={value}
              type="button"
              className={cn(
                'rounded-md px-2 py-1 text-[11px] font-medium transition',
                tab === value
                  ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900'
                  : 'text-zinc-500 hover:bg-zinc-100 dark:hover:bg-zinc-800',
              )}
              onClick={() => setTab(value)}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-2 py-2">
        {grouped.length === 0 && (
          <div className="px-4 py-10 text-center">
            <BookIcon className="mx-auto h-8 w-8 text-zinc-300 dark:text-zinc-700" />
            <p className="mt-3 text-xs text-zinc-500">
              {query ? t('drawer.noMatch') : t('drawer.empty')}
            </p>
            <button
              type="button"
              className="mt-2 text-xs font-medium text-blue-600 hover:underline dark:text-blue-400"
              onClick={() => setEditor({ initial: null, isNew: true })}
            >
              {t('drawer.create')}
            </button>
          </div>
        )}

        {grouped.map(({ library, prompts: items }) => {
          const enabled = !disabledLibraries.includes(library.id);
          return (
            <div key={library.id} className="mb-3">
              <div className="flex items-start justify-between gap-2 px-2 py-1.5">
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span className="text-[11px] font-semibold text-zinc-700 dark:text-zinc-300">
                      {library.name}
                    </span>
                    <span className="text-[10px] text-zinc-400">{items.length}</span>
                    {!enabled && (
                      <span className="rounded bg-zinc-100 px-1 text-[9px] text-zinc-500 dark:bg-zinc-800">
                        {t('drawer.disabled')}
                      </span>
                    )}
                  </div>
                  <div className="mt-0.5 text-[10px] text-zinc-400">{library.description}</div>
                </div>
                {library.source === 'builtin' && (
                  <button
                    type="button"
                    className={cn(
                      'relative h-4 w-7 shrink-0 rounded-full transition',
                      enabled
                        ? 'bg-blue-600'
                        : 'bg-zinc-200 dark:bg-zinc-700',
                    )}
                    onClick={() => onToggleLibrary(library.id)}
                    title={enabled ? t('drawer.disableLibrary') : t('drawer.enableLibrary')}
                    aria-pressed={enabled}
                  >
                    <span
                      className={cn(
                        'absolute top-0.5 h-3 w-3 rounded-full bg-white transition',
                        enabled ? 'left-3.5' : 'left-0.5',
                      )}
                    />
                  </button>
                )}
              </div>

              <div className={cn('space-y-0.5', !enabled && 'opacity-55')}>
                {items.map((prompt) => {
                  const usageCount = usage[prompt.id] ?? 0;
                  return (
                    <div
                      key={prompt.id}
                      className="group flex items-start gap-1 rounded-lg px-1 hover:bg-zinc-50 dark:hover:bg-zinc-900"
                    >
                      <button
                        type="button"
                        className="flex min-w-0 flex-1 items-start gap-2 px-1 py-2 text-left"
                        onClick={() => handleUse(prompt)}
                      >
                        <span className="mt-0.5 text-base leading-none">{prompt.icon || '✨'}</span>
                        <span className="min-w-0 flex-1">
                          <span className="flex items-baseline gap-1.5">
                            <span className="truncate text-xs font-medium text-zinc-800 dark:text-zinc-200">
                              {prompt.name}
                            </span>
                            {usageCount > 0 && (
                              <span className="shrink-0 text-[10px] text-zinc-400">
                                {t(
                                  usageCount === 1 ? 'drawer.usageOne' : 'drawer.usage',
                                  { count: usageCount },
                                )}
                              </span>
                            )}
                          </span>
                          <span className="mt-0.5 block truncate text-[11px] text-zinc-500">
                            {prompt.description || t('common.noDescription')}
                          </span>
                        </span>
                      </button>

                      <div className="flex shrink-0 items-center gap-0.5 pt-1 pr-1 opacity-0 transition group-hover:opacity-100">
                        {prompt.source === 'user' ? (
                          <>
                            <button
                              type="button"
                              className={iconButtonClass}
                              onClick={() => setEditor({ initial: prompt, isNew: false })}
                              title={t('drawer.editTitle')}
                            >
                              <SettingsIcon className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              className={iconButtonClass}
                              onClick={() => {
                                if (window.confirm(t('drawer.deleteConfirm', { name: prompt.name }))) {
                                  onDeletePrompt(prompt.id);
                                }
                              }}
                              title={t('drawer.deleteTitle')}
                            >
                              <TrashIcon className="h-3.5 w-3.5" />
                            </button>
                          </>
                        ) : (
                          <button
                            type="button"
                            className={ghostButtonClass}
                            onClick={() =>
                              setEditor({
                                initial: {
                                  ...prompt,
                                  name: t('drawer.copyName', { name: prompt.name }),
                                },
                                isNew: true,
                              })
                            }
                            title={t('drawer.copyTitle')}
                          >
                            {t('drawer.copy')}
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
