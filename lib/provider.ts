import { PROVIDERS } from './defaults';
import { t } from './i18n';
import type { ProviderId } from './types';

export function baseURLFor(providerId: ProviderId): string {
  return PROVIDERS.find((provider) => provider.id === providerId)?.baseURL ?? '';
}

export function isLocalEndpoint(baseURL: string): boolean {
  try {
    const { hostname } = new URL(baseURL);
    return (
      hostname === 'localhost' ||
      hostname === '127.0.0.1' ||
      hostname === '0.0.0.0' ||
      hostname === '::1'
    );
  } catch {
    return false;
  }
}

export async function fetchModels(baseURL: string, apiKey: string): Promise<string[]> {
  if (!baseURL.trim()) {
    throw new Error(t('errors.missingBaseURL'));
  }

  const endpoint = `${baseURL.replace(/\/+$/, '')}/models`;
  const response = await fetch(endpoint, {
    headers: apiKey ? { Authorization: `Bearer ${apiKey}` } : undefined,
  });

  if (!response.ok) {
    throw new Error(
      t('errors.requestFailed', {
        status: response.status,
        statusText: response.statusText,
      }),
    );
  }

  const data = (await response.json()) as { data?: Array<{ id?: string }> };
  const ids = (data.data ?? [])
    .map((item) => item.id)
    .filter((id): id is string => Boolean(id))
    .sort((a, b) => a.localeCompare(b));

  if (ids.length === 0) {
    throw new Error(t('errors.emptyModelList'));
  }

  return ids;
}
