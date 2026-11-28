import { useEffect, useMemo, useRef, useState } from 'react';
import type { ChatStatus } from 'ai';
import type { Attachment, Prompt } from '../../../lib/types';
import { filterPrompts, sortPrompts } from '../../../lib/prompt-utils';
import { cn, formatChars } from '../../../lib/utils';
import { useT } from '../hooks/useT';
import { ghostButtonClass } from '../lib/ui';
import SlashMenu from './SlashMenu';
import { SendIcon, StopIcon, TextSelectIcon, XIcon } from './icons';

type Props = {
  draft: string;
  onDraftChange: (value: string) => void;
  onSend: (text: string, promptId?: string) => void;
  onStop: () => void;
  status: ChatStatus;
  selection: Attachment | null;
  onRemoveSelection: () => void;
  onAttachSelection: () => void;
  prompts: Prompt[];
  libraries: Record<string, string>;
  usage: Record<string, number>;
  clickToSend: boolean;
  onPromptSelected: (prompt: Prompt) => void;
  onOpenPromptEditor: () => void;
};

const SLASH_PATTERN = /(?:^|\s)\/([\p{L}\p{N}\p{Script=Han}_-]*)$/u;

type SlashState = {
  start: number;
  end: number;
  query: string;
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
  prompts,
  libraries,
  usage,
  clickToSend,
  onPromptSelected,
  onOpenPromptEditor,
}: Props) {
  const { t, language } = useT();
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const composingRef = useRef(false);
  const [slash, setSlash] = useState<SlashState | null>(null);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [pendingCaret, setPendingCaret] = useState<number | null>(null);

  const busy = status === 'submitted' || status === 'streaming';

  const visiblePrompts = useMemo(
    () => sortPrompts(prompts, usage, language),
    [prompts, usage, language],
  );
  const matches = useMemo(
    () => (slash ? filterPrompts(visiblePrompts, slash.query) : []),
    [slash, visiblePrompts],
  );

  const slashQuery = slash?.query ?? null;

  useEffect(() => {
    setSelectedIndex(0);
  }, [slashQuery]);

  useEffect(() => {
    const element = textareaRef.current;
    if (!element) return;
    element.style.height = 'auto';
    element.style.height = `${Math.min(element.scrollHeight, 240)}px`;
  }, [draft]);

  useEffect(() => {
    if (pendingCaret === null) return;
    const element = textareaRef.current;
    if (!element) return;
    element.focus();
    element.setSelectionRange(pendingCaret, pendingCaret);
    setPendingCaret(null);
  }, [pendingCaret, draft]);

  const updateSlash = (value: string, caret: number) => {
    if (composingRef.current) {
      setSlash(null);
      return;
    }
    const before = value.slice(0, caret);
    const match = SLASH_PATTERN.exec(before);
    if (!match) {
      setSlash(null);
      return;
    }
    const query = match[1] ?? '';
    setSlash({
      start: before.length - query.length - 1,
      end: caret,
      query,
    });
  };

  const insertPrompt = (prompt: Prompt) => {
    const rendered = prompt.body.trim();

    const next = slash
      ? `${draft.slice(0, slash.start)}${rendered}${draft.slice(slash.end)}`
      : draft.trim()
        ? `${draft}\n\n${rendered}`
        : rendered;

    const caret = slash ? slash.start + rendered.length : next.length;

    setSlash(null);
    onDraftChange(next);
    setPendingCaret(caret);
    onPromptSelected(prompt);

    if (clickToSend) {
      void onSend(next, prompt.id);
    }
  };

  const submit = () => {
    const text = draft.trim();
    if (!text || busy) return;
    setSlash(null);
    onSend(text);
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.nativeEvent.isComposing) return;

    if (slash) {
      if (event.key === 'ArrowDown') {
        event.preventDefault();
        if (matches.length > 0) {
          setSelectedIndex((index) => (index + 1) % matches.length);
        }
        return;
      }
      if (event.key === 'ArrowUp') {
        event.preventDefault();
        if (matches.length > 0) {
          setSelectedIndex((index) => (index - 1 + matches.length) % matches.length);
        }
        return;
      }
      if (event.key === 'Enter' || event.key === 'Tab') {
        event.preventDefault();
        const prompt = matches[selectedIndex];
        if (prompt) insertPrompt(prompt);
        return;
      }
      if (event.key === 'Escape') {
        event.preventDefault();
        setSlash(null);
        return;
      }
    }

    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      submit();
    }
  };

  return (
    <div className="relative border-t border-zinc-200/80 px-3 pt-2 pb-3 dark:border-zinc-800">
      {slash && (
        <SlashMenu
          items={matches}
          libraries={libraries}
          selectedIndex={selectedIndex}
          query={slash.query}
          onSelect={insertPrompt}
          onHover={setSelectedIndex}
          onCreate={onOpenPromptEditor}
        />
      )}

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
          onChange={(event) => {
            const value = event.target.value;
            onDraftChange(value);
            updateSlash(value, event.target.selectionStart ?? value.length);
          }}
          onSelect={(event) => {
            updateSlash(event.currentTarget.value, event.currentTarget.selectionStart ?? 0);
          }}
          onKeyDown={handleKeyDown}
          onCompositionStart={() => {
            composingRef.current = true;
          }}
          onCompositionEnd={(event) => {
            composingRef.current = false;
            updateSlash(event.currentTarget.value, event.currentTarget.selectionStart ?? 0);
          }}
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
