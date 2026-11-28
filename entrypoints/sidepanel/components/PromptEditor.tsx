import { useRef, useState } from 'react';
import type { MessageKey } from '../../../lib/i18n';
import type { Prompt } from '../../../lib/types';
import { createId } from '../../../lib/utils';
import { useT } from '../hooks/useT';
import { inputClass, labelClass, primaryButtonClass, secondaryButtonClass } from '../lib/ui';
import { ChevronLeftIcon } from './icons';

type Props = {
  initial: Prompt | null;
  isNew: boolean;
  existingPrompts: Prompt[];
  onSave: (prompt: Prompt) => void;
  onCancel: () => void;
};

export default function PromptEditor({
  initial,
  isNew,
  existingPrompts,
  onSave,
  onCancel,
}: Props) {
  const { t } = useT();
  const [name, setName] = useState(initial?.name ?? '');
  const [icon, setIcon] = useState(initial?.icon ?? '✨');
  const [description, setDescription] = useState(initial?.description ?? '');
  const [body, setBody] = useState(initial?.body ?? '');
  const [error, setError] = useState<MessageKey | null>(null);
  const bodyRef = useRef<HTMLTextAreaElement>(null);

  const duplicateName = existingPrompts.some(
    (prompt) => prompt.name === name.trim() && prompt.id !== initial?.id,
  );

  const handleSave = () => {
    const trimmedName = name.trim();
    if (!trimmedName) {
      setError('editor.errorName');
      return;
    }
    if (trimmedName.includes('/')) {
      setError('editor.errorNameSlash');
      return;
    }
    if (!body.trim()) {
      setError('editor.errorBody');
      return;
    }

    const prompt: Prompt = {
      id: isNew || !initial ? createId('prompt') : initial.id,
      libraryId: 'user',
      name: trimmedName,
      icon: icon.trim() || '✨',
      description: description.trim(),
      body: body.trim(),
      source: 'user',
      createdAt: initial?.createdAt ?? Date.now(),
      updatedAt: Date.now(),
    };

    onSave(prompt);
  };

  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center gap-2 border-b border-zinc-200 px-3 py-2.5 dark:border-zinc-800">
        <button
          type="button"
          className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-zinc-500 transition hover:bg-zinc-100 hover:text-zinc-900 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
          onClick={onCancel}
          title={t('editor.back')}
        >
          <ChevronLeftIcon className="h-4 w-4" />
        </button>
        <div className="min-w-0 flex-1">
          <div className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
            {isNew ? t('editor.newTitle') : t('editor.editTitle')}
          </div>
          <div className="text-[11px] text-zinc-500">{t('editor.subtitle')}</div>
        </div>
        <button type="button" className={primaryButtonClass} onClick={handleSave}>
          {t('editor.save')}
        </button>
      </div>

      <div className="flex-1 space-y-3 overflow-y-auto px-3 py-3">
        <div className="flex gap-2">
          <div className="w-16 shrink-0">
            <label className={labelClass} htmlFor="pt-icon">
              {t('editor.icon')}
            </label>
            <input
              id="pt-icon"
              className={`${inputClass} text-center`}
              value={icon}
              maxLength={4}
              onChange={(event) => setIcon(event.target.value)}
            />
          </div>
          <div className="min-w-0 flex-1">
            <label className={labelClass} htmlFor="pt-name">
              {t('editor.name')}
            </label>
            <input
              id="pt-name"
              className={inputClass}
              value={name}
              placeholder={t('editor.namePlaceholder')}
              onChange={(event) => {
                setName(event.target.value);
                setError(null);
              }}
            />
          </div>
        </div>

        {duplicateName && (
          <p className="text-[11px] text-amber-600 dark:text-amber-400">
            {t('editor.duplicate')}
          </p>
        )}

        <div>
          <label className={labelClass} htmlFor="pt-description">
            {t('editor.description')}
          </label>
          <input
            id="pt-description"
            className={inputClass}
            value={description}
            placeholder={t('editor.descriptionPlaceholder')}
            onChange={(event) => setDescription(event.target.value)}
          />
        </div>

        <div>
          <span className={`${labelClass} mb-1.5 block`}>{t('editor.body')}</span>
          <textarea
            ref={bodyRef}
            id="pt-body"
            className={`${inputClass} min-h-48 font-mono text-xs leading-relaxed`}
            value={body}
            placeholder={t('editor.bodyPlaceholder')}
            onChange={(event) => {
              setBody(event.target.value);
              setError(null);
            }}
          />
        </div>

        {error && <p className="text-xs text-red-500">{t(error)}</p>}
      </div>

      <div className="flex justify-end gap-2 border-t border-zinc-200 px-3 py-2 dark:border-zinc-800">
        <button type="button" className={secondaryButtonClass} onClick={onCancel}>
          {t('editor.cancel')}
        </button>
        <button type="button" className={primaryButtonClass} onClick={handleSave}>
          {t('editor.savePrompt')}
        </button>
      </div>
    </div>
  );
}
