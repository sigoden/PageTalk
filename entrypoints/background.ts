import { browser } from 'wxt/browser';
import { deleteStoredSession } from '../lib/session';

export default defineBackground(() => {
  void browser.sidePanel
    ?.setPanelBehavior({ openPanelOnActionClick: true })
    .catch(() => {
      // Older Chromium builds do not support this API.
    });

  // Fallback for builds where setPanelBehavior is unavailable.
  browser.action.onClicked.addListener((tab) => {
    if (!tab.windowId || !browser.sidePanel?.open) return;
    void browser.sidePanel.open({ windowId: tab.windowId }).catch(() => {
      // Opening the panel requires a user gesture.
    });
  });

  browser.tabs.onRemoved.addListener((tabId) => {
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
