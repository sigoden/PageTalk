import { useEffect, useRef } from 'react';
import type { ChatStatus } from 'ai';
import type { Attachment } from '../../../lib/types';
import { cn, formatChars } from '../../../lib/utils';
import { useT } from '../hooks/useT';
import { ghostButtonClass } from '../lib/ui';
import { SendIcon, StopIcon, TextSelectIcon, XIcon } from './icons';

type Props = {
  draft: string;
  onDraftChange: (value: string) => void;
  onSend: (text: string) => void;
  onStop: () => void;
  status: ChatStatus;
  selection: Attachment | null;
  onRemoveSelection: () => void;
  onAttachSelection: () => void;
};

export default function Composer({
  draft,
  onDraftChange,
  onSend,
  onStop,
  status,
  selection,
  onRemoveSelection,
  onAttachSelection,
}: Props) {
  const { t } = useT();
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const busy = status === 'submitted' || status === 'streaming';

  useEffect(() => {
    const element = textareaRef.current;
    if (!element) return;
    element.style.height = 'auto';
    element.style.height = `${Math.min(element.scrollHeight, 240)}px`;
  }, [draft]);

  const submit = () => {
    const text = draft.trim();
    if (!text || busy) return;
    onSend(text);
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.nativeEvent.isComposing) return;

    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      submit();
    }
  };

  return (
    <div className="relative border-t border-zinc-200/80 px-3 pt-2 pb-3 dark:border-zinc-800">
      {selection && (
        <div className="mb-2 inline-flex max-w-full items-center gap-1.5 rounded-md bg-zinc-100 px-2 py-1 text-[11px] text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300">
          <TextSelectIcon className="h-3.5 w-3.5 shrink-0" />
          <span className="truncate">
            {t('composer.selection')} · {formatChars(selection.chars)}
          </span>
          <button
            type="button"
            className="ml-0.5 shrink-0 rounded p-0.5 text-zinc-400 transition hover:bg-zinc-200 hover:text-zinc-700 dark:hover:bg-zinc-700 dark:hover:text-zinc-100"
            onClick={onRemoveSelection}
            title={t('composer.removeSelection')}
          >
            <XIcon className="h-3 w-3" />
          </button>
        </div>
      )}

      <div className="rounded-xl border border-zinc-200 bg-white shadow-sm transition focus-within:border-blue-400 focus-within:ring-2 focus-within:ring-blue-100 dark:border-zinc-800 dark:bg-zinc-900 dark:focus-within:border-blue-600 dark:focus-within:ring-blue-950/60">
        <textarea
          ref={textareaRef}
          className="composer-textarea w-full bg-transparent px-3 pt-2.5 text-[13px] leading-relaxed text-zinc-900 outline-none placeholder:text-zinc-400 dark:text-zinc-100 dark:placeholder:text-zinc-500"
          value={draft}
          rows={1}
          placeholder={t('composer.placeholder')}
          onChange={(event) => onDraftChange(event.target.value)}
          onKeyDown={handleKeyDown}
        />

        <div className="flex items-center justify-between gap-2 px-2 pb-1.5">
          <div className="flex min-w-0 items-center gap-0.5">
            <button
              type="button"
              className={cn(
                ghostButtonClass,
                selection &&
                  'bg-blue-50 text-blue-700 hover:bg-blue-100 hover:text-blue-800 dark:bg-blue-950/40 dark:text-blue-300 dark:hover:bg-blue-950/60 dark:hover:text-blue-200',
              )}
              onClick={onAttachSelection}
              title={t('composer.attachSelectionTitle')}
              aria-pressed={selection !== null}
            >
              <TextSelectIcon className="h-3.5 w-3.5" />
              {t('composer.selection')}
            </button>
          </div>

          <div className="flex shrink-0 items-center gap-1.5">
            <span className="hidden text-[10px] text-zinc-400 min-[380px]:inline">
              {t('composer.enterToSend')}
            </span>
            {busy ? (
              <button
                type="button"
                className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-zinc-900 text-white transition hover:bg-zinc-700 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-300"
                onClick={onStop}
                title={t('composer.stopTitle')}
              >
                <StopIcon className="h-4 w-4" />
              </button>
            ) : (
              <button
                type="button"
                className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-blue-600 text-white transition hover:bg-blue-500 disabled:cursor-not-allowed disabled:bg-zinc-200 disabled:text-zinc-400 dark:disabled:bg-zinc-800 dark:disabled:text-zinc-600"
                onClick={submit}
                disabled={!draft.trim()}
                title={t('composer.sendTitle')}
              >
                <SendIcon className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
