import { useEffect, useState } from 'react';
import { extractPage, getPageInfo } from '../../../lib/extract';
import { deleteStoredSession, loadStoredSession } from '../../../lib/session';
import { useAppStore } from '../../../lib/store';
import type { LoadedPage, StoredSession } from '../../../lib/types';
import { hostnameOf, isRestrictedUrl } from '../../../lib/utils';
import type { ActiveTab } from '../hooks/useActiveTab';
import { useT } from '../hooks/useT';
import ChatPanel from './ChatPanel';

type BootState =
  | { status: 'loading' }
  | {
      status: 'ready';
      page: LoadedPage | null;
      pageError: string | null;
      session: StoredSession | null;
      stale: boolean;
      docId: string;
    };

export default function Workspace({ tab }: { tab: ActiveTab }) {
  const { t } = useT();
  const [state, setState] = useState<BootState>({ status: 'loading' });

  useEffect(() => {
    let cancelled = false;
    const settings = useAppStore.getState().settings;

    const boot = async () => {
      if (tab.url && isRestrictedUrl(tab.url)) {
        await deleteStoredSession(tab.id);
        if (cancelled) return;
        setState({
          status: 'ready',
          page: null,
          pageError: t('workspace.unsupported'),
          session: null,
          stale: false,
          docId: '',
        });
        return;
      }

      try {
        const info = await getPageInfo(tab.id);
        if (cancelled) return;

        const stored = await loadStoredSession(tab.id);
        let session: StoredSession | null = null;

        if (stored) {
          if (stored.docId === info.docId && stored.url === info.url) {
            session = stored;
          } else {
            await deleteStoredSession(tab.id);
          }
        }

        let page: LoadedPage | null = null;
        let pageError: string | null = null;
        const host = hostnameOf(info.url);
        const shouldRead = settings.autoRead && !settings.excludedHosts.includes(host);

        if (shouldRead) {
          try {
            page = await extractPage(tab.id, settings.maxContextChars);
          } catch (error) {
            pageError = error instanceof Error ? error.message : t('errors.readPageFailed');
          }
        }

        if (cancelled) return;
        setState({
          status: 'ready',
          page,
          pageError,
          session,
          stale: false,
          docId: info.docId,
        });
      } catch {
        await deleteStoredSession(tab.id);
        if (cancelled) return;
        setState({
          status: 'ready',
          page: null,
          pageError: t('workspace.unsupported'),
          session: null,
          stale: false,
          docId: '',
        });
      }
    };

    void boot();

    return () => {
      cancelled = true;
    };
  }, [tab.id]);

  if (state.status === 'loading') {
    return (
      <div className="flex h-full items-center justify-center bg-white dark:bg-zinc-950">
        <div className="flex flex-col items-center gap-3">
          <div className="h-5 w-5 animate-spin rounded-full border-2 border-zinc-300 border-t-blue-600 dark:border-zinc-700 dark:border-t-blue-400" />
          <span className="text-xs text-zinc-400">{t('workspace.loading')}</span>
        </div>
      </div>
    );
  }

  return (
    <ChatPanel
      key={`${tab.id}:${state.docId}`}
      tabId={tab.id}
      tabUrl={tab.url}
      tabTitle={tab.title}
      docId={state.docId}
      initialPage={state.page}
      initialPageError={state.pageError}
      initialSession={state.session}
      initialStale={state.stale}
    />
  );
}
