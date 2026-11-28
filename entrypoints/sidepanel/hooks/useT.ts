import { useMemo } from 'react';
import {
  resolveLanguage,
  translate,
  type Language,
  type MessageKey,
  type TParams,
} from '../../../lib/i18n';
import { useAppStore } from '../../../lib/store';

export function useT(): {
  t: (key: MessageKey, params?: TParams) => string;
  language: Language;
} {
  const preference = useAppStore((state) => state.settings.language);
  const language = resolveLanguage(preference);

  const t = useMemo(
    () => (key: MessageKey, params?: TParams) =>
      translate(language, key, params),
    [language],
  );

  return { t, language };
}
