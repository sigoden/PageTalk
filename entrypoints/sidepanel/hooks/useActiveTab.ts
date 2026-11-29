import { useEffect, useState } from 'react';
import { browser } from 'wxt/browser';

export type ActiveTab = {
  id: number;
  url: string;
  title: string;
};

export function useActiveTab(): ActiveTab | null {
  const [tab, setTab] = useState<ActiveTab | null>(null);

  useEffect(() => {
    let disposed = false;

    const refresh = async () => {
      // Panels are tab-specific: while this one is hidden another tab is active,
      // so follow the window only once it is visible again.
      if (document.visibilityState === 'hidden') return;

      const tabs = await browser.tabs.query({ active: true, currentWindow: true });
      const active = tabs[0];
      if (!active?.id || disposed) return;

      const next: ActiveTab = {
        id: active.id,
        url: active.url ?? '',
        title: active.title ?? '',
      };

      setTab((previous) => {
        if (
          previous &&
          previous.id === next.id &&
          previous.url === next.url &&
          previous.title === next.title
        ) {
          return previous;
        }
        return next;
      });
    };

    void refresh();

    const onActivated = () => {
      void refresh();
    };
    const onUpdated = () => {
      void refresh();
    };
    const onVisibilityChange = () => {
      if (document.visibilityState === 'visible') void refresh();
    };

    browser.tabs.onActivated.addListener(onActivated);
    browser.tabs.onUpdated.addListener(onUpdated);
    document.addEventListener('visibilitychange', onVisibilityChange);

    return () => {
      disposed = true;
      browser.tabs.onActivated.removeListener(onActivated);
      browser.tabs.onUpdated.removeListener(onUpdated);
      document.removeEventListener('visibilitychange', onVisibilityChange);
    };
  }, []);

  return tab;
}
