import { browser } from 'wxt/browser';

export async function readLocal<T>(key: string, fallback: T): Promise<T> {
  const result = await browser.storage.local.get(key);
  const value = result[key];
  return value === undefined ? fallback : (value as T);
}

export async function writeLocal(key: string, value: unknown): Promise<void> {
  await browser.storage.local.set({ [key]: value });
}
