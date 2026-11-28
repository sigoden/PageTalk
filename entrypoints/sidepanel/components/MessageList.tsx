import { useEffect, useRef, useState } from 'react';
import type { ChatStatus } from 'ai';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import type { ChatMessage } from '../../../lib/types';
import { formatChars } from '../../../lib/utils';
import { useT } from '../hooks/useT';
import { ghostButtonClass } from '../lib/ui';
import { AlertIcon, CheckIcon, CopyIcon, FileTextIcon, SparklesIcon, TextSelectIcon } from './icons';

type Props = {
  messages: ChatMessage[];
  status: ChatStatus;
  error: Error | undefined;
  onRetry: () => void;
  onClearError: () => void;
};

function messageText(message: ChatMessage): string {
  return message.parts
    .filter((part) => part.type === 'text')
    .map((part) => (part.type === 'text' ? part.text : ''))
    .join('');
}

function TypingDots() {
  return (
    <span className="inline-flex gap-0.5">
      <span className="h-1 w-1 animate-bounce rounded-full bg-current [animation-delay:-0.2s]" />
      <span className="h-1 w-1 animate-bounce rounded-full bg-current [animation-delay:-0.1s]" />
      <span className="h-1 w-1 animate-bounce rounded-full bg-current" />
    </span>
  );
}

function CopyButton({ text }: { text: string }) {
  const { t } = useT();
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      // Clipboard can be unavailable in some contexts.
    }
  };

  return (
    <button
      type="button"
      className={ghostButtonClass}
      onClick={() => void handleCopy()}
      title={t('message.copyTitle')}
    >
      {copied ? <CheckIcon className="h-3.5 w-3.5" /> : <CopyIcon className="h-3.5 w-3.5" />}
      {copied ? t('message.copied') : t('message.copy')}
    </button>
  );
}

export default function MessageList({
  messages,
  status,
  error,
  onRetry,
  onClearError,
}: Props) {
  const { t } = useT();
  const scrollRef = useRef<HTMLDivElement>(null);
  const bottomRef = useRef<HTMLDivElement>(null);
  const [pinned, setPinned] = useState(true);

  useEffect(() => {
    if (!pinned) return;
    bottomRef.current?.scrollIntoView({ block: 'end' });
  }, [messages, status, pinned]);

  const handleScroll = () => {
    const element = scrollRef.current;
    if (!element) return;
    const distance = element.scrollHeight - element.scrollTop - element.clientHeight;
    setPinned(distance < 80);
  };

  if (messages.length === 0 && !error) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center px-6 text-center">
        <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-600 dark:bg-blue-950/50 dark:text-blue-400">
          <SparklesIcon className="h-5 w-5" />
        </div>
        <h2 className="text-sm font-semibold text-zinc-800 dark:text-zinc-200">
          {t('message.emptyTitle')}
        </h2>
        <p className="mt-1 text-xs leading-relaxed text-zinc-500">
          {t('message.emptyBefore')}{' '}
          <span className="font-mono text-zinc-700 dark:text-zinc-300">/</span>{' '}
          {t('message.emptyAfter')}
        </p>
      </div>
    );
  }

  const lastIndex = messages.length - 1;
  const busy = status === 'submitted' || status === 'streaming';

  return (
    <div
      ref={scrollRef}
      onScroll={handleScroll}
      className="flex-1 space-y-4 overflow-y-auto px-3 py-3"
    >
      {messages.map((message, index) => {
        const text = messageText(message);
        const isLast = index === lastIndex;
        const isStreaming =
          isLast && message.role === 'assistant' && status === 'streaming';
        const pending = isLast && message.role === 'assistant' && busy && !text;
        const reasoning = message.parts.some(
          (part) => part.type === 'reasoning' && part.text.trim().length > 0,
        );
        const refs = message.metadata?.attachments ?? [];

        if (message.role === 'user') {
          return (
            <div key={message.id} className="flex flex-col items-end gap-1">
              {refs.length > 0 && (
                <div className="flex max-w-[92%] flex-wrap justify-end gap-1">
                  {refs.map((ref) => (
                    <span
                      key={ref.id}
                      className="inline-flex items-center gap-1 rounded-md bg-zinc-100 px-1.5 py-1 text-[10px] text-zinc-500 dark:bg-zinc-800 dark:text-zinc-400"
                    >
                      {ref.kind === 'page' ? (
                        <FileTextIcon className="h-3 w-3" />
                      ) : (
                        <TextSelectIcon className="h-3 w-3" />
                      )}
                      {ref.kind === 'page'
                        ? t('chat.attachment.page')
                        : t('chat.attachment.selection')}{' '}
                      · {formatChars(ref.chars)}
                    </span>
                  ))}
                </div>
              )}
              <div className="max-w-[92%] rounded-2xl rounded-br-md bg-blue-600 px-3 py-2 text-[13px] leading-relaxed whitespace-pre-wrap text-white">
                {text}
              </div>
            </div>
          );
        }

        if (message.role === 'assistant' && isLast && status === 'error' && !text) {
          return null;
        }

        return (
          <div key={message.id} className="group flex flex-col gap-1">
            <div className="chat-markdown text-[13.5px] text-zinc-800 dark:text-zinc-200">
              {text ? (
                <ReactMarkdown
                  remarkPlugins={[remarkGfm]}
                  components={{
                    a: ({ node: _node, ...props }) => (
                      <a {...props} target="_blank" rel="noopener noreferrer" />
                    ),
                  }}
                >
                  {text}
                </ReactMarkdown>
              ) : pending ? (
                <span className="inline-flex items-center gap-2 text-xs text-zinc-400">
                  <TypingDots />
                  {reasoning ? t('message.thinking') : t('message.preparing')}
                </span>
              ) : (
                <span className="text-xs text-zinc-400">{t('message.noContent')}</span>
              )}
              {isStreaming && text && <span className="stream-caret" />}
            </div>
            {text && (
              <div className="flex justify-start opacity-0 transition group-hover:opacity-100">
                <CopyButton text={text} />
              </div>
            )}
          </div>
        );
      })}

      {status === 'submitted' && messages[lastIndex]?.role === 'user' && (
        <div className="flex items-center gap-2 text-xs text-zinc-400">
          <TypingDots />
          {t('message.thinking')}
        </div>
      )}

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-700 dark:border-red-900/60 dark:bg-red-950/30 dark:text-red-300">
          <div className="flex items-start gap-2">
            <AlertIcon className="mt-0.5 h-4 w-4 shrink-0" />
            <div className="min-w-0 flex-1 break-words">{error.message || t('message.requestFailed')}</div>
          </div>
          <div className="mt-2 flex gap-2">
            <button
              type="button"
              className="rounded-md bg-red-600 px-2 py-1 text-[11px] font-medium text-white transition hover:bg-red-500"
              onClick={onRetry}
            >
              {t('message.retry')}
            </button>
            <button
              type="button"
              className="rounded-md px-2 py-1 text-[11px] font-medium text-red-600 transition hover:bg-red-100 dark:text-red-300 dark:hover:bg-red-900/40"
              onClick={onClearError}
            >
              {t('message.dismiss')}
            </button>
          </div>
        </div>
      )}

      <div ref={bottomRef} />
    </div>
  );
}
