import { useEffect } from 'react';
import { isLocalEndpoint } from '../../lib/provider';
import { useAppStore } from '../../lib/store';
import { useActiveTab } from './hooks/useActiveTab';
import { useT } from './hooks/useT';
import Onboarding from './components/Onboarding';
import Workspace from './components/Workspace';

function LoadingScreen() {
  const { t } = useT();
  return (
    <div className="flex h-full items-center justify-center bg-white dark:bg-zinc-950">
      <div className="flex flex-col items-center gap-3">
        <div className="h-5 w-5 animate-spin rounded-full border-2 border-zinc-300 border-t-blue-600 dark:border-zinc-700 dark:border-t-blue-400" />
        <span className="text-xs text-zinc-400">{t('app.starting')}</span>
      </div>
    </div>
  );
}

export default function App() {
  const ready = useAppStore((state) => state.ready);
  const settings = useAppStore((state) => state.settings);
  const init = useAppStore((state) => state.init);
  const saveSettings = useAppStore((state) => state.saveSettings);
  const tab = useActiveTab();
  const { language } = useT();

  useEffect(() => {
    void init();
  }, [init]);

  useEffect(() => {
    document.documentElement.lang = language === 'zh' ? 'zh-CN' : 'en';
  }, [language]);

  if (!ready) return <LoadingScreen />;

  const configured =
    settings.onboardingDone &&
    Boolean(settings.baseURL.trim()) &&
    Boolean(settings.modelId.trim()) &&
    (Boolean(settings.apiKey.trim()) || isLocalEndpoint(settings.baseURL));

  if (!configured) {
    return <Onboarding initial={settings} onComplete={saveSettings} />;
  }

  if (!tab) return <LoadingScreen />;

  return <Workspace key={tab.id} tab={tab} />;
}
