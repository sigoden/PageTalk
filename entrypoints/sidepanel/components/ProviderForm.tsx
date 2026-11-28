import { useState } from 'react';
import { PROVIDERS } from '../../../lib/defaults';
import { fetchModels } from '../../../lib/provider';
import type { ProviderId, Settings } from '../../../lib/types';
import { useT } from '../hooks/useT';
import { inputClass, labelClass, secondaryButtonClass } from '../lib/ui';
import { CheckIcon } from './icons';

type ProviderValue = Pick<Settings, 'providerId' | 'baseURL' | 'apiKey' | 'modelId'>;

type Props = {
  value: ProviderValue;
  onChange: (patch: Partial<ProviderValue>) => void;
};

type TestState =
  | { status: 'idle' }
  | { status: 'loading' }
  | { status: 'ok'; count: number }
  | { status: 'error'; message: string };

export default function ProviderForm({ value, onChange }: Props) {
  const { t } = useT();
  const [models, setModels] = useState<string[]>([]);
  const [test, setTest] = useState<TestState>({ status: 'idle' });

  const handleProviderChange = (providerId: ProviderId) => {
    const preset = PROVIDERS.find((item) => item.id === providerId);
    if (providerId === 'custom') {
      onChange({ providerId });
      return;
    }
    onChange({ providerId, baseURL: preset?.baseURL ?? value.baseURL });
  };

  const handleFetchModels = async () => {
    setTest({ status: 'loading' });
    try {
      const list = await fetchModels(value.baseURL, value.apiKey);
      setModels(list);
      setTest({ status: 'ok', count: list.length });
      if (!value.modelId && list[0]) onChange({ modelId: list[0] });
    } catch (error) {
      setTest({
        status: 'error',
        message: error instanceof Error ? error.message : t('provider.connectionFailed'),
      });
    }
  };

  return (
    <div className="space-y-3">
      <div>
        <label className={labelClass} htmlFor="pt-provider">
          {t('provider.provider')}
        </label>
        <select
          id="pt-provider"
          className={inputClass}
          value={value.providerId}
          onChange={(event) => handleProviderChange(event.target.value as ProviderId)}
        >
          {PROVIDERS.map((provider) => (
            <option key={provider.id} value={provider.id}>
              {provider.label}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className={labelClass} htmlFor="pt-base-url">
          {t('provider.baseURL')}
        </label>
        <input
          id="pt-base-url"
          className={inputClass}
          value={value.baseURL}
          placeholder="https://api.example.com/v1"
          onChange={(event) => onChange({ baseURL: event.target.value })}
          spellCheck={false}
        />
      </div>

      <div>
        <label className={labelClass} htmlFor="pt-api-key">
          {t('provider.apiKey')}
        </label>
        <input
          id="pt-api-key"
          className={inputClass}
          type="password"
          value={value.apiKey}
          placeholder="sk-..."
          onChange={(event) => onChange({ apiKey: event.target.value })}
          spellCheck={false}
          autoComplete="off"
        />
      </div>

      <div>
        <label className={labelClass} htmlFor="pt-model">
          {t('provider.modelId')}
        </label>
        <div className="flex gap-2">
          <input
            id="pt-model"
            className={inputClass}
            value={value.modelId}
            placeholder={t('provider.modelPlaceholder')}
            onChange={(event) => onChange({ modelId: event.target.value })}
            list="pt-model-options"
            spellCheck={false}
          />
          <datalist id="pt-model-options">
            {models.map((model) => (
              <option key={model} value={model} />
            ))}
          </datalist>
          <button
            type="button"
            className={`${secondaryButtonClass} shrink-0`}
            onClick={() => void handleFetchModels()}
            disabled={test.status === 'loading'}
          >
            {test.status === 'loading'
              ? t('provider.fetching')
              : t('provider.fetchModels')}
          </button>
        </div>
        {test.status === 'ok' && (
          <p className="mt-1.5 flex items-center gap-1 text-xs text-emerald-600 dark:text-emerald-400">
            <CheckIcon className="h-3.5 w-3.5" />
            {t('provider.connected', { count: test.count })}
          </p>
        )}
        {test.status === 'error' && (
          <p className="mt-1.5 text-xs text-red-500">{test.message}</p>
        )}
      </div>
    </div>
  );
}
