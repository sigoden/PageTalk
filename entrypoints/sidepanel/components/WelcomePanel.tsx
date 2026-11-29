import type { Prompt } from '../../../lib/types';
import { useT } from '../hooks/useT';
import { LogoMark } from './icons';

type Props = {
  prompts: Prompt[];
  busy: boolean;
  onSend: (prompt: Prompt) => void;
};

export default function WelcomePanel({ prompts, busy, onSend }: Props) {
  const { t } = useT();

  return (
    <div className="flex flex-1 items-center justify-center px-4 py-6">
      <div className="w-full max-w-sm rounded-2xl border border-zinc-200 bg-white p-5 text-center shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
        <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600 dark:bg-blue-950/50 dark:text-blue-400">
          <LogoMark className="h-6 w-6" />
        </div>
        <h2 className="mt-3 text-sm font-semibold text-zinc-900 dark:text-zinc-100">
          {t('welcome.title')}
        </h2>
        <p className="mt-1 text-xs leading-relaxed text-zinc-500">{t('welcome.subtitle')}</p>

        {prompts.length > 0 ? (
          <div className="mt-4 flex flex-wrap justify-center gap-2">
            {prompts.map((prompt) => (
              <button
                key={prompt.id}
                type="button"
                data-prompt-badge="true"
                className="inline-flex max-w-full items-center gap-1.5 rounded-full border border-zinc-200 bg-zinc-50 px-3 py-1.5 text-xs font-medium text-zinc-700 transition hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700 disabled:cursor-not-allowed disabled:opacity-50 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-200 dark:hover:border-blue-700 dark:hover:bg-blue-950/40 dark:hover:text-blue-300"
                onClick={() => onSend(prompt)}
                disabled={busy}
                title={prompt.body}
              >
                <span className="leading-none">{prompt.icon || '✨'}</span>
                <span className="truncate">{prompt.name}</span>
              </button>
            ))}
          </div>
        ) : (
          <p className="mt-4 text-xs text-zinc-400">{t('welcome.empty')}</p>
        )}
      </div>
    </div>
  );
}
