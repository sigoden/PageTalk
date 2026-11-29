import { useEffect, useMemo, useState } from 'react';
import type { Prompt } from '../../../lib/types';
import { filterPrompts } from '../../../lib/prompt-utils';
import { cn } from '../../../lib/utils';
import { useT } from '../hooks/useT';
import { iconButtonClass, inputClass, primaryButtonClass } from '../lib/ui';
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
  usage: Record<string, number>;
  onUse: (prompt: Prompt) => void;
  onTogglePrompt: (prompt: Prompt) => void;
  onSavePrompt: (prompt: Prompt) => void;
  onDeletePrompt: (id: string) => void;
};

export default function PromptDrawer({
  open,
  onClose,
  prompts,
  usage,
  onUse,
  onTogglePrompt,
  onSavePrompt,
  onDeletePrompt,
}: Props) {
  const { t } = useT();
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

  const visible = useMemo(() => filterPrompts(prompts, query), [prompts, query]);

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
      </div>

      <div className="flex-1 overflow-y-auto px-2 py-2">
        {visible.length === 0 && (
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

        <div className="space-y-0.5">
          {visible.map((prompt) => {
            const usageCount = usage[prompt.id] ?? 0;
            return (
              <div
                key={prompt.id}
                className={cn(
                  'group flex items-center gap-1 rounded-lg px-1 hover:bg-zinc-50 dark:hover:bg-zinc-900',
                  !prompt.enabled && 'opacity-55',
                )}
              >
                <button
                  type="button"
                  className="flex min-w-0 flex-1 items-center gap-2 px-1 py-2 text-left disabled:cursor-not-allowed"
                  onClick={() => handleUse(prompt)}
                  disabled={!prompt.enabled}
                >
                  <span className="text-base leading-none">{prompt.icon || '✨'}</span>
                  <span className="min-w-0 flex-1">
                    <span className="flex items-center gap-1.5">
                      <span className="truncate text-xs font-medium text-zinc-800 dark:text-zinc-200">
                        {prompt.name}
                      </span>
                      <span className="shrink-0 rounded bg-zinc-100 px-1 text-[9px] text-zinc-500 dark:bg-zinc-800 dark:text-zinc-400">
                        {prompt.source === 'builtin'
                          ? t('drawer.badge.builtin')
                          : t('drawer.badge.mine')}
                      </span>
                      {usageCount > 0 && (
                        <span className="shrink-0 text-[10px] text-zinc-400">
                          {t(usageCount === 1 ? 'drawer.usageOne' : 'drawer.usage', {
                            count: usageCount,
                          })}
                        </span>
                      )}
                      {!prompt.enabled && (
                        <span className="shrink-0 rounded bg-zinc-100 px-1 text-[9px] text-zinc-500 dark:bg-zinc-800">
                          {t('drawer.disabled')}
                        </span>
                      )}
                    </span>
                  </span>
                </button>

                <div className="flex shrink-0 items-center gap-0.5 pr-1">
                  {prompt.source === 'user' && (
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
                  )}

                  <button
                    type="button"
                    className={cn(
                      'relative h-4 w-7 shrink-0 rounded-full transition',
                      prompt.enabled ? 'bg-blue-600' : 'bg-zinc-200 dark:bg-zinc-700',
                    )}
                    onClick={() => onTogglePrompt(prompt)}
                    title={
                      prompt.enabled ? t('drawer.disablePrompt') : t('drawer.enablePrompt')
                    }
                    aria-pressed={prompt.enabled}
                  >
                    <span
                      className={cn(
                        'absolute top-0.5 h-3 w-3 rounded-full bg-white transition',
                        prompt.enabled ? 'left-3.5' : 'left-0.5',
                      )}
                    />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
