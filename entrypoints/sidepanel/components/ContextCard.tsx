import { useState } from 'react';
import type { LoadedPage } from '../../../lib/types';
import { cn, formatChars } from '../../../lib/utils';
import { useT } from '../hooks/useT';
import { ghostButtonClass } from '../lib/ui';
import { AlertIcon, ChevronDownIcon, FileTextIcon, RefreshIcon, CheckIcon } from './icons';

type Props = {
  page: LoadedPage | null;
  loading: boolean;
  error: string | null;
  unread: boolean;
  attached: boolean;
  stale: boolean;
  selectionActive: boolean;
  onToggleAttach: () => void;
  onRefresh: () => void;
};

export default function ContextCard({
  page,
  loading,
  error,
  unread,
  attached,
  stale,
  selectionActive,
  onToggleAttach,
  onRefresh,
}: Props) {
  const { t } = useT();
  const [expanded, setExpanded] = useState(false);

  if (loading && !page) {
    return (
      <div className="border-b border-zinc-200/80 px-3 py-2.5 dark:border-zinc-800">
        <div className="flex items-center gap-2 text-xs text-zinc-400">
          <div className="h-6 w-6 animate-pulse rounded-md bg-zinc-200 dark:bg-zinc-800" />
          <div className="h-3 w-32 animate-pulse rounded bg-zinc-200 dark:bg-zinc-800" />
        </div>
      </div>
    );
  }

  if (!page) {
    return (
      <div className="border-b border-zinc-200/80 px-3 py-2.5 dark:border-zinc-800">
        <div className="flex items-start gap-2">
          <AlertIcon
            className={cn(
              'mt-0.5 h-4 w-4 shrink-0',
              unread ? 'text-zinc-400' : 'text-amber-500',
            )}
          />
          <div className="min-w-0 flex-1">
            <div className="text-xs font-medium text-zinc-700 dark:text-zinc-300">
              {unread ? t('context.unreadTitle') : t('context.unsupportedTitle')}
            </div>
            <div className="mt-0.5 text-[11px] text-zinc-500">
              {unread
                ? t('context.unreadHint')
                : (error ?? t('context.unsupportedHint'))}
            </div>
          </div>
          <button type="button" className={ghostButtonClass} onClick={onRefresh}>
            <RefreshIcon className="h-3.5 w-3.5" />
            {unread ? t('context.read') : t('context.retry')}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="border-b border-zinc-200/80 dark:border-zinc-800">
      <div className="px-3 py-2.5">
        <div className="flex items-start gap-2">
          <div className="mt-0.5 rounded-md bg-zinc-100 p-1.5 text-zinc-500 dark:bg-zinc-800 dark:text-zinc-400">
            <FileTextIcon className="h-4 w-4" />
          </div>

          <div className="min-w-0 flex-1">
            <div className="truncate text-xs font-medium text-zinc-800 dark:text-zinc-200">
              {page.title || t('context.untitledPage')}
            </div>
            <div className="mt-0.5 flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-[11px] text-zinc-500">
              <span>{formatChars(page.originalChars)}</span>
              {page.truncated && (
                <span className="rounded bg-amber-100 px-1 text-[10px] font-medium text-amber-700 dark:bg-amber-900/40 dark:text-amber-300">
                  {t('context.truncated')}
                </span>
              )}
              <span className="text-zinc-300 dark:text-zinc-700">·</span>
              <span
                className={cn(
                  attached && selectionActive
                    ? 'text-blue-600 dark:text-blue-400'
                    : attached
                      ? 'text-emerald-600 dark:text-emerald-400'
                      : 'text-zinc-400 dark:text-zinc-500',
                )}
              >
                {attached && selectionActive
                  ? t('context.selectionOnly')
                  : attached
                    ? t('context.attached')
                    : t('context.detached')}
              </span>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-0.5">
            <button
              type="button"
              className={cn(
                'inline-flex h-7 items-center gap-1 rounded-md px-1.5 text-[11px] font-medium transition',
                attached
                  ? 'text-emerald-600 hover:bg-emerald-50 dark:text-emerald-400 dark:hover:bg-emerald-900/30'
                  : 'text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800',
              )}
              onClick={onToggleAttach}
              title={attached ? t('context.detachPageTitle') : t('context.attachPageTitle')}
              aria-pressed={attached}
            >
              {attached ? <CheckIcon className="h-3.5 w-3.5" /> : <FileTextIcon className="h-3.5 w-3.5" />}
              {attached ? t('context.attachedShort') : t('context.attach')}
            </button>
            <button
              type="button"
              className="inline-flex h-7 w-7 items-center justify-center rounded-md text-zinc-400 transition hover:bg-zinc-100 hover:text-zinc-700 dark:hover:bg-zinc-800 dark:hover:text-zinc-200"
              onClick={onRefresh}
              title={t('context.refreshTitle')}
            >
              <RefreshIcon className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        {stale && (
          <div className="mt-2 flex items-center justify-between rounded-md bg-amber-50 px-2 py-1.5 text-[11px] text-amber-700 dark:bg-amber-950/40 dark:text-amber-300">
            <span>{t('context.stale')}</span>
            <button
              type="button"
              className="font-medium underline underline-offset-2"
              onClick={onRefresh}
            >
              {t('context.refresh')}
            </button>
          </div>
        )}

        <button
          type="button"
          className="mt-1 inline-flex items-center gap-1 text-[11px] text-zinc-400 transition hover:text-zinc-600 dark:hover:text-zinc-300"
          onClick={() => setExpanded((value) => !value)}
        >
          <ChevronDownIcon
            className={cn('h-3 w-3 transition-transform', expanded && 'rotate-180')}
          />
          {expanded ? t('context.collapsePreview') : t('context.expandPreview')}
        </button>
      </div>

      {expanded && (
        <pre className="max-h-52 overflow-auto border-t border-zinc-100 bg-zinc-50 px-3 py-2 text-[11px] leading-relaxed whitespace-pre-wrap text-zinc-600 dark:border-zinc-800 dark:bg-zinc-900/60 dark:text-zinc-400">
          {page.markdown}
        </pre>
      )}
    </div>
  );
}
