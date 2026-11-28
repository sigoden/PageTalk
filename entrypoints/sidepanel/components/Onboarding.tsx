import { useState } from 'react';
import type { MessageKey } from '../../../lib/i18n';
import { isLocalEndpoint } from '../../../lib/provider';
import type { Settings } from '../../../lib/types';
import { inputClass, labelClass, primaryButtonClass } from '../lib/ui';
import { useT } from '../hooks/useT';
import ProviderForm from './ProviderForm';
import { LogoMark } from './icons';

type Props = {
  initial: Settings;
  onComplete: (settings: Settings) => void;
};

export default function Onboarding({ initial, onComplete }: Props) {
  const { t } = useT();
  const [form, setForm] = useState<Settings>(initial);
  const [error, setError] = useState<MessageKey | null>(null);

  const patch = (value: Partial<Settings>) =>
    setForm((current) => ({ ...current, ...value }));

  const canStart =
    Boolean(form.baseURL.trim() && form.modelId.trim()) &&
    (Boolean(form.apiKey.trim()) || isLocalEndpoint(form.baseURL));

  const handleStart = () => {
    if (!form.baseURL.trim()) {
      setError('onboarding.errorBaseURL');
      return;
    }
    if (!form.apiKey.trim() && !isLocalEndpoint(form.baseURL)) {
      setError('onboarding.errorApiKey');
      return;
    }
    if (!form.modelId.trim()) {
      setError('onboarding.errorModelId');
      return;
    }
    onComplete({ ...form, onboardingDone: true });
  };

  return (
    <div className="flex h-full flex-col overflow-y-auto bg-white dark:bg-zinc-950">
      <div className="mx-auto w-full max-w-md px-5 py-8">
        <div className="flex items-center gap-2.5">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600 dark:bg-blue-950/50 dark:text-blue-400">
            <LogoMark className="h-6 w-6" />
          </div>
          <div>
            <h1 className="text-lg font-semibold text-zinc-900 dark:text-zinc-100">PageTalk</h1>
            <p className="text-[11px] text-zinc-500">{t('onboarding.tagline')}</p>
          </div>
        </div>

        <ul className="mt-6 space-y-2 text-xs text-zinc-600 dark:text-zinc-400">
          <li className="flex gap-2">
            <span className="text-blue-600 dark:text-blue-400">1.</span>
            {t('onboarding.step1')}
          </li>
          <li className="flex gap-2">
            <span className="text-blue-600 dark:text-blue-400">2.</span>
            <span>
              {t('onboarding.step2.before')}{' '}
              <span className="font-mono text-zinc-800 dark:text-zinc-200">/</span>{' '}
              {t('onboarding.step2.after')}
            </span>
          </li>
          <li className="flex gap-2">
            <span className="text-blue-600 dark:text-blue-400">3.</span>
            {t('onboarding.step3')}
          </li>
        </ul>

        <div className="mt-6 rounded-xl border border-zinc-200 p-3 dark:border-zinc-800">
          <ProviderForm value={form} onChange={patch} />

          <label className="mt-3 flex items-start gap-2">
            <input
              type="checkbox"
              className="mt-0.5 h-3.5 w-3.5 rounded border-zinc-300 accent-blue-600"
              checked={form.persistKey}
              onChange={(event) => patch({ persistKey: event.target.checked })}
            />
            <span className="text-[11px] text-zinc-500">
              {t('onboarding.persistKey')}
            </span>
          </label>
        </div>

        <div className="mt-4">
          <label className={labelClass} htmlFor="pt-onboarding-note">
            {t('onboarding.privacyTitle')}
          </label>
          <p
            id="pt-onboarding-note"
            className="rounded-lg bg-zinc-50 px-3 py-2 text-[11px] leading-relaxed text-zinc-500 dark:bg-zinc-900 dark:text-zinc-400"
          >
            {t('onboarding.privacyBody')}
          </p>
        </div>

        {error && <p className="mt-3 text-xs text-red-500">{t(error)}</p>}

        <button
          type="button"
          className={`${primaryButtonClass} mt-4 w-full`}
          onClick={handleStart}
          disabled={!canStart}
        >
          {t('onboarding.start')}
        </button>

        <p className="mt-3 text-center text-[10px] text-zinc-400">
          {t('onboarding.footer')}
        </p>
      </div>
    </div>
  );
}
