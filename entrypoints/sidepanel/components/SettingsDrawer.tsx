import { useEffect, useState } from 'react';
import { MAX_CONTEXT_LIMIT, MIN_CONTEXT_LIMIT } from '../../../lib/defaults';
import type { LanguagePreference, Settings } from '../../../lib/types';
import { useT } from '../hooks/useT';
import { inputClass, labelClass, primaryButtonClass, secondaryButtonClass } from '../lib/ui';
import ProviderForm from './ProviderForm';
import { ChevronLeftIcon } from './icons';

type Props = {
  open: boolean;
  settings: Settings;
  onSave: (settings: Settings) => void;
  onClose: () => void;
};

export default function SettingsDrawer({ open, settings, onSave, onClose }: Props) {
  const { t } = useT();
  const [form, setForm] = useState<Settings>(settings);
  const [excludedText, setExcludedText] = useState(settings.excludedHosts.join('\n'));

  useEffect(() => {
    if (open) {
      setForm(settings);
      setExcludedText(settings.excludedHosts.join('\n'));
    }
  }, [open, settings]);

  useEffect(() => {
    if (!open) return;
    const handler = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [open, onClose]);

  if (!open) return null;

  const patch = (value: Partial<Settings>) => setForm((current) => ({ ...current, ...value }));

  const handleSave = () => {
    const parsed = Number.isFinite(form.maxContextChars) ? form.maxContextChars : 24000;
    const maxContextChars = Math.min(
      MAX_CONTEXT_LIMIT,
      Math.max(MIN_CONTEXT_LIMIT, Math.round(parsed)),
    );
    const excludedHosts = excludedText
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean);
    onSave({ ...form, maxContextChars, excludedHosts });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-30 flex flex-col bg-white dark:bg-zinc-950">
      <div className="flex items-center gap-2 border-b border-zinc-200 px-3 py-2.5 dark:border-zinc-800">
        <button
          type="button"
          className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-zinc-500 transition hover:bg-zinc-100 hover:text-zinc-900 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
          onClick={onClose}
          title={t('settings.close')}
        >
          <ChevronLeftIcon className="h-4 w-4" />
        </button>
        <div className="min-w-0 flex-1">
          <div className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
            {t('settings.title')}
          </div>
          <div className="text-[11px] text-zinc-500">{t('settings.subtitle')}</div>
        </div>
      </div>

      <div className="flex-1 space-y-5 overflow-y-auto px-3 py-4">
        <section className="space-y-3">
          <h3 className="text-[11px] font-semibold tracking-wide text-zinc-400 uppercase">
            {t('settings.section.language')}
          </h3>
          <div>
            <label className={labelClass} htmlFor="pt-language">
              {t('settings.language')}
            </label>
            <select
              id="pt-language"
              className={inputClass}
              value={form.language}
              onChange={(event) =>
                patch({ language: event.target.value as LanguagePreference })
              }
            >
              <option value="auto">{t('settings.languageAuto')}</option>
              <option value="zh">{t('settings.languageZh')}</option>
              <option value="en">{t('settings.languageEn')}</option>
            </select>
            <p className="mt-1 text-[11px] text-zinc-500">
              {t('settings.languageHint')}
            </p>
          </div>
        </section>

        <section>
          <h3 className="mb-2 text-[11px] font-semibold tracking-wide text-zinc-400 uppercase">
            {t('settings.section.model')}
          </h3>
          <ProviderForm value={form} onChange={patch} />
        </section>

        <section className="space-y-3">
          <h3 className="text-[11px] font-semibold tracking-wide text-zinc-400 uppercase">
            {t('settings.section.chat')}
          </h3>

          <label className="flex items-start gap-2">
            <input
              type="checkbox"
              className="mt-0.5 h-3.5 w-3.5 rounded border-zinc-300 accent-blue-600"
              checked={form.persistKey}
              onChange={(event) => patch({ persistKey: event.target.checked })}
            />
            <span>
              <span className="block text-xs font-medium text-zinc-700 dark:text-zinc-300">
                {t('settings.persistKey')}
              </span>
              <span className="block text-[11px] text-zinc-500">
                {t('settings.persistKeyHint')}
              </span>
            </span>
          </label>

          <label className="flex items-start gap-2">
            <input
              type="checkbox"
              className="mt-0.5 h-3.5 w-3.5 rounded border-zinc-300 accent-blue-600"
              checked={form.autoRead}
              onChange={(event) => patch({ autoRead: event.target.checked })}
            />
            <span>
              <span className="block text-xs font-medium text-zinc-700 dark:text-zinc-300">
                {t('settings.autoRead')}
              </span>
              <span className="block text-[11px] text-zinc-500">
                {t('settings.autoReadHint')}
              </span>
            </span>
          </label>

          <label className="flex items-start gap-2">
            <input
              type="checkbox"
              className="mt-0.5 h-3.5 w-3.5 rounded border-zinc-300 accent-blue-600"
              checked={form.clickToSend}
              onChange={(event) => patch({ clickToSend: event.target.checked })}
            />
            <span>
              <span className="block text-xs font-medium text-zinc-700 dark:text-zinc-300">
                {t('settings.clickToSend')}
              </span>
              <span className="block text-[11px] text-zinc-500">
                {t('settings.clickToSendHint')}
              </span>
            </span>
          </label>

          <div>
            <label className={labelClass} htmlFor="pt-temperature">
              {t('settings.temperature', { value: form.temperature.toFixed(1) })}
            </label>
            <input
              id="pt-temperature"
              type="range"
              min={0}
              max={1}
              step={0.1}
              value={form.temperature}
              className="w-full accent-blue-600"
              onChange={(event) => patch({ temperature: Number(event.target.value) })}
            />
          </div>
        </section>

        <section className="space-y-3">
          <h3 className="text-[11px] font-semibold tracking-wide text-zinc-400 uppercase">
            {t('settings.section.context')}
          </h3>

          <div>
            <label className={labelClass} htmlFor="pt-max-chars">
              {t('settings.maxChars')}
            </label>
            <input
              id="pt-max-chars"
              type="number"
              min={MIN_CONTEXT_LIMIT}
              max={MAX_CONTEXT_LIMIT}
              step={1000}
              className={inputClass}
              value={form.maxContextChars}
              onChange={(event) => patch({ maxContextChars: Number(event.target.value) })}
            />
            <p className="mt-1 text-[11px] text-zinc-500">
              {t('settings.maxCharsHint', {
                min: MIN_CONTEXT_LIMIT,
                max: MAX_CONTEXT_LIMIT,
              })}
            </p>
          </div>

          <div>
            <label className={labelClass} htmlFor="pt-excluded">
              {t('settings.excluded')}
            </label>
            <textarea
              id="pt-excluded"
              className={`${inputClass} min-h-20 font-mono text-xs`}
              value={excludedText}
              placeholder={'mail.google.com\nbank.example.com'}
              onChange={(event) => setExcludedText(event.target.value)}
            />
            <p className="mt-1 text-[11px] text-zinc-500">
              {t('settings.excludedHint')}
            </p>
          </div>
        </section>
      </div>

      <div className="flex justify-end gap-2 border-t border-zinc-200 px-3 py-2 dark:border-zinc-800">
        <button type="button" className={secondaryButtonClass} onClick={onClose}>
          {t('settings.cancel')}
        </button>
        <button type="button" className={primaryButtonClass} onClick={handleSave}>
          {t('settings.save')}
        </button>
      </div>
    </div>
  );
}
