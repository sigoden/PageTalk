import { browser } from 'wxt/browser';
import type { StoredSession } from './types';

const MAX_MESSAGES = 100;

const sessionKey = (tabId: number) => `session:${tabId}`;

export async function loadStoredSession(tabId: number): Promise<StoredSession | null> {
  try {
    const result = await browser.storage.session.get(sessionKey(tabId));
    return (result[sessionKey(tabId)] as StoredSession | undefined) ?? null;
  } catch {
    return null;
  }
}

export async function saveStoredSession(session: StoredSession): Promise<void> {
  try {
    const messages = session.messages.slice(-MAX_MESSAGES);
    const usedAttachmentIds = new Set<string>();
    for (const message of messages) {
      for (const ref of message.metadata?.attachments ?? []) {
        usedAttachmentIds.add(ref.id);
      }
    }

    const attachments = Object.fromEntries(
      Object.entries(session.attachments).filter(([id]) => usedAttachmentIds.has(id)),
    );

    const trimmed: StoredSession = {
      ...session,
      messages,
      attachments,
      updatedAt: Date.now(),
    };
    await browser.storage.session.set({ [sessionKey(session.tabId)]: trimmed });
  } catch {
    // Session storage is best effort.
  }
}

export async function deleteStoredSession(tabId: number): Promise<void> {
  try {
    await browser.storage.session.remove(sessionKey(tabId));
  } catch {
    // Ignore.
  }
}
