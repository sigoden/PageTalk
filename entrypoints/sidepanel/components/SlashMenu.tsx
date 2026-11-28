import { useEffect, useRef } from 'react';
import type { Prompt } from '../../../lib/types';
import { cn } from '../../../lib/utils';
import { useT } from '../hooks/useT';

type Props = {
  items: Prompt[];
  libraries: Record<string, string>;
  selectedIndex: number;
  query: string;
  onSelect: (prompt: Prompt) => void;
  onHover: (index: number) => void;
  onCreate: () => void;
};

export default function SlashMenu({
  items,
  libraries,
  selectedIndex,
  query,
  onSelect,
  onHover,
  onCreate,
}: Props) {
  const { t } = useT();
  const itemRefs = useRef<Array<HTMLButtonElement | null>>([]);

  useEffect(() => {
    itemRefs.current[selectedIndex]?.scrollIntoView({ block: 'nearest' });
  }, [selectedIndex]);

  return (
    <div className="absolute bottom-full left-0 right-0 z-20 mb-2 overflow-hidden rounded-xl border border-zinc-200 bg-white shadow-xl dark:border-zinc-700 dark:bg-zinc-900">
      <div className="flex items-center justify-between border-b border-zinc-100 px-3 py-1.5 dark:border-zinc-800">
        <span className="text-[11px] font-medium text-zinc-500">
          {query ? t('slash.matching', { query }) : t('slash.choose')}
        </span>
        <span className="text-[10px] text-zinc-400">{t('slash.keyboard')}</span>
      </div>

      <div className="max-h-64 overflow-y-auto py-1">
        {items.length === 0 ? (
          <div className="px-3 py-6 text-center">
            <p className="text-xs text-zinc-500">{t('slash.noMatch')}</p>
            <button
              type="button"
              className="mt-2 text-xs font-medium text-blue-600 hover:underline dark:text-blue-400"
              onClick={onCreate}
            >
              {t('slash.create')}
            </button>
          </div>
        ) : (
          items.map((prompt, index) => (
            <button
              key={prompt.id}
              ref={(element) => {
                itemRefs.current[index] = element;
              }}
              type="button"
              className={cn(
                'flex w-full items-start gap-2 px-3 py-2 text-left transition',
                index === selectedIndex
                  ? 'bg-blue-50 dark:bg-blue-950/40'
                  : 'hover:bg-zinc-50 dark:hover:bg-zinc-800/60',
              )}
              onMouseEnter={() => onHover(index)}
              onClick={() => onSelect(prompt)}
            >
              <span className="mt-0.5 text-base leading-none">{prompt.icon || '✨'}</span>
              <span className="min-w-0 flex-1">
                <span className="flex items-baseline gap-1.5">
                  <span className="truncate text-xs font-medium text-zinc-800 dark:text-zinc-200">
                    {prompt.name}
                  </span>
                  <span className="shrink-0 text-[10px] text-zinc-400">
                    {libraries[prompt.libraryId] ?? ''}
                  </span>
                </span>
                <span className="mt-0.5 block truncate text-[11px] text-zinc-500">
                  {prompt.description || t('common.noDescription')}
                </span>
              </span>
            </button>
          ))
        )}
      </div>
    </div>
  );
}
