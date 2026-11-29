import { browser } from 'wxt/browser';
import {
  SWITCH_GRACE_MS,
  activeTabIds,
  closePanelTab,
  initPanelState,
  isPanelTabCached,
  markPanelTab,
  openPanelTab,
  shouldForgetClosedTab,
  syncPanelTab,
  unmarkPanelTab,
} from '../lib/panel';
import { deleteStoredSession } from '../lib/session';

export default defineBackground(() => {
  // Panels are tab-specific, so the action click is handled below instead of
  // letting Chrome toggle a global panel.
  void browser.sidePanel
    ?.setPanelBehavior({ openPanelOnActionClick: false })
    .catch(() => {
      // Older Chromium builds do not support this API.
    });

  void initPanelState();

  let lastActivationAt = 0;
  // Guards a pending close against a panel the user already reopened.
  const lastOpenedAt = new Map<number, number>();

  browser.action.onClicked.addListener((tab) => {
    const tabId = tab.id;
    if (typeof tabId !== 'number') return;

    if (isPanelTabCached(tabId) && closePanelTab(tabId)) {
      void unmarkPanelTab(tabId);
      return;
    }

    lastOpenedAt.set(tabId, Date.now());
    void markPanelTab(tabId);
    openPanelTab(tabId);
  });

  browser.tabs.onActivated.addListener(({ tabId }) => {
    lastActivationAt = Date.now();
    void syncPanelTab(tabId);
  });

  browser.sidePanel?.onOpened?.addListener((info) => {
    const tabId = info.tabId;
    if (typeof tabId !== 'number') return;
    lastOpenedAt.set(tabId, Date.now());
    void markPanelTab(tabId);
  });

  browser.sidePanel?.onClosed?.addListener((info) => {
    const tabId = info.tabId;
    if (typeof tabId !== 'number') return;

    // Switching tabs hides the panel and reports a close too, so only forget the
    // tab when the user closed the panel of the tab they are looking at.
    const closedAt = Date.now();
    void (async () => {
      const activeIds = await activeTabIds(info.windowId);
      if (!shouldForgetClosedTab(tabId, activeIds, Date.now() - lastActivationAt)) return;
      if ((lastOpenedAt.get(tabId) ?? 0) > closedAt) return;

      await unmarkPanelTab(tabId);
      // Drop the tab-specific entry so switching back does not flash the panel.
      await syncPanelTab(tabId);
    })();
  });

  browser.tabs.onRemoved.addListener((tabId) => {
    lastOpenedAt.delete(tabId);
    void unmarkPanelTab(tabId);

    // Delay so the side panel's unmount handler can persist its final state first.
    setTimeout(() => {
      void deleteStoredSession(tabId);
    }, 1500);
  });

  browser.tabs.onUpdated.addListener((tabId, changeInfo) => {
    if (changeInfo.status === 'loading') {
      void deleteStoredSession(tabId);
    }
  });
});
