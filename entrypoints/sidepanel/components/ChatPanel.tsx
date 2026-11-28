import { useEffect, useMemo, useRef, useState } from 'react';
import { useChat } from '@ai-sdk/react';
import { browser } from 'wxt/browser';
import { getBuiltinLibraries, getBuiltinPrompts } from '../../../lib/builtin';
import { extractPage, getSelection, truncateMarkdown } from '../../../lib/extract';
import { getUserLibrary } from '../../../lib/prompt-utils';
import { deleteStoredSession, saveStoredSession } from '../../../lib/session';
import { useAppStore } from '../../../lib/store';
import { createChatTransport } from '../../../lib/transport';
import type {
  Attachment,
  AttachmentRef,
  ChatMessage,
  LoadedPage,
  Prompt,
  StoredSession,
} from '../../../lib/types';
import { createId } from '../../../lib/utils';
import { useT } from '../hooks/useT';
import Composer from './Composer';
import ContextCard from './ContextCard';
import MessageList from './MessageList';
import PromptDrawer from './PromptDrawer';
import SettingsDrawer from './SettingsDrawer';
import { BookIcon, LogoMark, PlusIcon, SettingsIcon } from './icons';

type Props = {
  tabId: number;
  tabUrl: string;
  tabTitle: string;
  docId: string;
  initialPage: LoadedPage | null;
  initialPageError: string | null;
  initialSession: StoredSession | null;
  initialStale: boolean;
};

export default function ChatPanel({
  tabId,
  tabUrl,
  tabTitle,
  docId,
  initialPage,
  initialPageError,
  initialSession,
  initialStale,
}: Props) {
  const { t, language } = useT();
  const settings = useAppStore((state) => state.settings);
  const userPrompts = useAppStore((state) => state.userPrompts);
  const usage = useAppStore((state) => state.usage);
  const disabledLibraries = useAppStore((state) => state.disabledLibraries);
  const saveSettings = useAppStore((state) => state.saveSettings);
  const upsertPrompt = useAppStore((state) => state.upsertPrompt);
  const deletePrompt = useAppStore((state) => state.deletePrompt);
  const bumpUsage = useAppStore((state) => state.bumpUsage);
  const toggleLibrary = useAppStore((state) => state.toggleLibrary);

  const [page, setPage] = useState<LoadedPage | null>(initialPage);
  const [pageLoading, setPageLoading] = useState(false);
  const [pageError, setPageError] = useState<string | null>(initialPageError);
  const [attached, setAttached] = useState(true);
  const [stale, setStale] = useState(initialStale);
  const [contextVersion, setContextVersion] = useState(initialSession?.contextVersion ?? 1);
  const sentContextVersionRef = useRef(initialSession?.sentContextVersion ?? 0);
  const attachmentsRef = useRef<Record<string, Attachment>>(
    initialSession?.attachments ?? {},
  );

  const pageRef = useRef<LoadedPage | null>(initialPage);
  const attachedRef = useRef(true);
  const contextVersionRef = useRef(initialSession?.contextVersion ?? 1);
  const selectionRef = useRef<Attachment | null>(null);
  const sendingRef = useRef(false);

  const bumpContextVersion = () => {
    contextVersionRef.current += 1;
    setContextVersion(contextVersionRef.current);
  };

  const [draft, setDraft] = useState(initialSession?.draft ?? '');
  const [selection, setSelection] = useState<Attachment | null>(null);
  const [drawer, setDrawer] = useState<'prompts' | 'settings' | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const applySelection = (value: Attachment | null) => {
    selectionRef.current = value;
    setSelection(value);
  };

  const transport = useMemo(
    () =>
      createChatTransport(
        () => useAppStore.getState().settings,
        (id) => attachmentsRef.current[id],
      ),
    [],
  );

  const chat = useChat<ChatMessage>({ transport });

  const hydratedRef = useRef(false);
  useEffect(() => {
    if (hydratedRef.current) return;
    hydratedRef.current = true;
    if (initialSession?.messages?.length) {
      chat.setMessages(initialSession.messages);
    }
  }, [chat, initialSession]);

  const libraries = useMemo(
    () => [...getBuiltinLibraries(language), getUserLibrary(language)],
    [language],
  );
  const libraryNames = useMemo(
    () => Object.fromEntries(libraries.map((library) => [library.id, library.name])),
    [libraries],
  );

  const builtinPrompts = useMemo(() => getBuiltinPrompts(language), [language]);

  const composerPrompts = useMemo(
    () => [
      ...builtinPrompts.filter(
        (prompt) => !disabledLibraries.includes(prompt.libraryId),
      ),
      ...userPrompts,
    ],
    [builtinPrompts, disabledLibraries, userPrompts],
  );

  const drawerPrompts = useMemo(
    () => [...builtinPrompts, ...userPrompts],
    [builtinPrompts, userPrompts],
  );

  useEffect(() => {
    if (page && tabUrl && page.url !== tabUrl) setStale(true);
  }, [page, tabUrl]);

  useEffect(() => {
    if (!notice) return;
    const timer = window.setTimeout(() => setNotice(null), 2600);
    return () => window.clearTimeout(timer);
  }, [notice]);

  const reloadPage = async (options?: { silent?: boolean }): Promise<boolean> => {
    setPageLoading(true);
    try {
      const loaded = await extractPage(tabId, settings.maxContextChars);
      pageRef.current = loaded;
      setPage(loaded);
      setPageError(null);
      setStale(false);
      attachedRef.current = true;
      setAttached(true);
      bumpContextVersion();
      if (!options?.silent) setNotice(t('chat.notice.reloaded'));
      return true;
    } catch (error) {
      setPageError(error instanceof Error ? error.message : t('errors.readPageFailed'));
      return false;
    } finally {
      setPageLoading(false);
    }
  };

  const reloadPageRef = useRef(reloadPage);
  reloadPageRef.current = reloadPage;
  const awaitingReloadRef = useRef(false);
  const chatRef = useRef(chat);
  chatRef.current = chat;

  useEffect(() => {
    const onUpdated = (updatedTabId: number, changeInfo: { status?: string }) => {
      if (updatedTabId !== tabId) return;

      if (changeInfo.status === 'loading') {
        awaitingReloadRef.current = true;
        const current = chatRef.current;
        current.stop();
        current.setMessages([]);
        current.clearError();
        setDraft('');
        applySelection(null);
        pageRef.current = null;
        setPage(null);
        setPageError(null);
        setStale(false);
        attachmentsRef.current = {};
        sentContextVersionRef.current = 0;
        void deleteStoredSession(tabId);
        return;
      }

      if (changeInfo.status === 'complete' && awaitingReloadRef.current) {
        awaitingReloadRef.current = false;
        void reloadPageRef.current();
      }
    };

    browser.tabs.onUpdated.addListener(onUpdated);
    return () => browser.tabs.onUpdated.removeListener(onUpdated);
  }, [tabId]);

  const toggleAttach = () => {
    if (!pageRef.current) {
      void reloadPage();
      return;
    }
    if (!attachedRef.current) {
      attachedRef.current = true;
      setAttached(true);
      bumpContextVersion();
    } else {
      attachedRef.current = false;
      setAttached(false);
    }
  };

  const attachSelection = async () => {
    try {
      const text = await getSelection(tabId);
      if (!text.trim()) {
        setNotice(t('chat.notice.noSelection'));
        return;
      }
      const truncated = truncateMarkdown(text, settings.maxContextChars);
      const attachment: Attachment = {
        id: createId('selection'),
        kind: 'selection',
        label: t('chat.attachment.selection'),
        chars: truncated.text.length,
        text: truncated.text,
        truncated: truncated.truncated,
        url: tabUrl,
        title: tabTitle,
      };
      attachmentsRef.current[attachment.id] = attachment;
      applySelection(attachment);
      setNotice(t('chat.notice.selectionAttached'));
    } catch {
      setNotice(t('chat.notice.selectionFailed'));
    }
  };

  const handlePromptSelected = (prompt: Prompt) => {
    bumpUsage(prompt.id);
  };

  const handleSend = async (text: string, _promptId?: string) => {
    const trimmed = text.trim();
    if (!trimmed) return;
    if (sendingRef.current) return;
    if (chat.status === 'submitted' || chat.status === 'streaming') return;
    sendingRef.current = true;

    const refs: AttachmentRef[] = [];
    const currentSelection = selectionRef.current;

    try {
      if (currentSelection) {
        // Selection only: page content is intentionally left out.
        refs.push({
          id: currentSelection.id,
          kind: 'selection',
          label: t('chat.attachment.selection'),
          chars: currentSelection.chars,
          url: currentSelection.url,
        });
        applySelection(null);
      } else if (attachedRef.current) {
        if (pageRef.current && pageRef.current.url !== tabUrl) {
          const refreshed = await reloadPage({ silent: true });
          if (!refreshed) {
            setNotice(t('chat.notice.refreshFailed'));
            return;
          }
        }

        const currentPage = pageRef.current;
        if (
          currentPage &&
          sentContextVersionRef.current !== contextVersionRef.current
        ) {
          const version = contextVersionRef.current;
          const id = `page:${currentPage.docId}:${version}`;
          const attachment: Attachment = {
            id,
            kind: 'page',
            label: t('chat.attachment.page'),
            chars: currentPage.chars,
            text: currentPage.markdown,
            truncated: currentPage.truncated,
            url: currentPage.url,
            title: currentPage.title,
          };
          attachmentsRef.current[id] = attachment;
          refs.push({
            id,
            kind: 'page',
            label: t('chat.attachment.page'),
            chars: currentPage.chars,
            url: currentPage.url,
            title: currentPage.title,
          });
          sentContextVersionRef.current = version;
        }
      }

      setDraft('');
      await chat.sendMessage({ text: trimmed, metadata: { attachments: refs } });
    } catch (error) {
      setNotice(error instanceof Error ? error.message : t('chat.notice.sendFailed'));
    } finally {
      sendingRef.current = false;
    }
  };

  const handleNewChat = () => {
    const busy = chat.status === 'submitted' || chat.status === 'streaming';
    if (busy) {
      if (!window.confirm(t('chat.confirmBusy'))) return;
      chat.stop();
    } else if (chat.messages.length > 0) {
      if (!window.confirm(t('chat.confirmClear'))) return;
    }

    chat.setMessages([]);
    chat.clearError();
    setDraft('');
    applySelection(null);
    attachmentsRef.current = {};
    sentContextVersionRef.current = 0;
    bumpContextVersion();
    setStale(false);
    void deleteStoredSession(tabId);
  };

  const handleRetry = () => {
    chat.clearError();
    if (chat.messages.length === 0) return;
    void chat.regenerate().catch((error) => {
      setNotice(error instanceof Error ? error.message : t('chat.notice.retryFailed'));
    });
  };

  const usePromptFromDrawer = async (prompt: Prompt) => {
    const rendered = prompt.body.trim();
    const next = draft.trim() ? `${draft}\n\n${rendered}` : rendered;
    setDraft(next);
    await handlePromptSelected(prompt);
    if (settings.clickToSend) {
      await handleSend(next, prompt.id);
    }
  };

  const persistRef = useRef<() => void>(() => {});
  persistRef.current = () => {
    void saveStoredSession({
      tabId,
      docId: page?.docId ?? docId,
      url: page?.url ?? tabUrl,
      pageTitle: page?.title ?? tabTitle,
      messages: chat.messages,
      attachments: attachmentsRef.current,
      draft,
      contextVersion,
      sentContextVersion: sentContextVersionRef.current,
      updatedAt: Date.now(),
    });
  };

  const saveTimerRef = useRef<number | null>(null);

  useEffect(() => {
    if (!hydratedRef.current) return;
    if (saveTimerRef.current !== null) return;

    saveTimerRef.current = window.setTimeout(() => {
      saveTimerRef.current = null;
      persistRef.current();
    }, 500);
  }, [chat.messages, draft, contextVersion, page, tabId, tabUrl, tabTitle, docId]);

  useEffect(() => {
    const handlePageHide = () => {
      persistRef.current();
    };
    window.addEventListener('pagehide', handlePageHide);
    return () => window.removeEventListener('pagehide', handlePageHide);
  }, []);

  useEffect(() => {
    return () => {
      if (saveTimerRef.current !== null) {
        window.clearTimeout(saveTimerRef.current);
        saveTimerRef.current = null;
      }
      persistRef.current();
    };
  }, []);

  return (
    <div className="flex h-full min-h-0 flex-col bg-white dark:bg-zinc-950">
      <header className="flex items-center gap-1.5 border-b border-zinc-200/80 px-2.5 py-2 dark:border-zinc-800">
        <LogoMark className="h-5 w-5 text-blue-600 dark:text-blue-400" />
        <span className="text-sm font-semibold tracking-tight text-zinc-900 dark:text-zinc-100">
          PageTalk
        </span>
        <div className="ml-auto flex items-center gap-0.5">
          <button
            type="button"
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-zinc-500 transition hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
            onClick={handleNewChat}
            title={t('chat.newChat')}
          >
            <PlusIcon className="h-4 w-4" />
          </button>
          <button
            type="button"
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-zinc-500 transition hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
            onClick={() => setDrawer('prompts')}
            title={t('chat.promptLibrary')}
          >
            <BookIcon className="h-4 w-4" />
          </button>
          <button
            type="button"
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-zinc-500 transition hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
            onClick={() => setDrawer('settings')}
            title={t('chat.settings')}
          >
            <SettingsIcon className="h-4 w-4" />
          </button>
        </div>
      </header>

      <ContextCard
        page={page}
        loading={pageLoading}
        error={pageError}
        unread={!page && !pageError && !pageLoading}
        attached={attached}
        stale={stale}
        selectionActive={selection !== null}
        onToggleAttach={toggleAttach}
        onRefresh={() => void reloadPage()}
      />

      <MessageList
        messages={chat.messages}
        status={chat.status}
        error={chat.error}
        onRetry={handleRetry}
        onClearError={chat.clearError}
      />

      <Composer
        draft={draft}
        onDraftChange={setDraft}
        onSend={(text, promptId) => void handleSend(text, promptId)}
        onStop={chat.stop}
        status={chat.status}
        selection={selection}
        onRemoveSelection={() => applySelection(null)}
        onAttachSelection={() => void attachSelection()}
        prompts={composerPrompts}
        libraries={libraryNames}
        usage={usage}
        clickToSend={settings.clickToSend}
        onPromptSelected={handlePromptSelected}
        onOpenPromptEditor={() => setDrawer('prompts')}
      />

      <PromptDrawer
        open={drawer === 'prompts'}
        onClose={() => setDrawer(null)}
        prompts={drawerPrompts}
        libraries={libraries}
        disabledLibraries={disabledLibraries}
        usage={usage}
        onUse={(prompt) => void usePromptFromDrawer(prompt)}
        onToggleLibrary={toggleLibrary}
        onSavePrompt={upsertPrompt}
        onDeletePrompt={deletePrompt}
      />

      <SettingsDrawer
        open={drawer === 'settings'}
        settings={settings}
        onSave={saveSettings}
        onClose={() => setDrawer(null)}
      />

      {notice && (
        <div className="pointer-events-none fixed bottom-24 left-1/2 z-40 -translate-x-1/2 rounded-full bg-zinc-900 px-3 py-1.5 text-[11px] text-white shadow-lg dark:bg-zinc-100 dark:text-zinc-900">
          {notice}
        </div>
      )}
    </div>
  );
}
