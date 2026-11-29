import { create } from 'zustand';
import { DEFAULT_SETTINGS } from './defaults';
import { resolveLanguage, setLanguage } from './i18n';
import type { Prompt, Settings } from './types';
import { readLocal, writeLocal } from './storage';

type AppState = {
  ready: boolean;
  settings: Settings;
  userPrompts: Prompt[];
  usage: Record<string, number>;
  disabledPrompts: string[];
  init: () => Promise<void>;
  saveSettings: (settings: Settings) => void;
  updateSettings: (patch: Partial<Settings>) => void;
  upsertPrompt: (prompt: Prompt) => void;
  deletePrompt: (id: string) => void;
  bumpUsage: (id: string) => void;
  togglePrompt: (prompt: Prompt) => void;
};

let initPromise: Promise<void> | null = null;

function persistSettings(settings: Settings): void {
  const stored = settings.persistKey ? settings : { ...settings, apiKey: '' };
  void writeLocal('settings', stored);
}

export const useAppStore = create<AppState>((set, get) => ({
  ready: false,
  settings: DEFAULT_SETTINGS,
  userPrompts: [],
  usage: {},
  disabledPrompts: [],

  init: () => {
    if (initPromise) return initPromise;

    initPromise = (async () => {
      try {
        const [storedSettings, userPrompts, usage, disabledPrompts] = await Promise.all([
          readLocal<Settings>('settings', DEFAULT_SETTINGS),
          readLocal<Prompt[]>('userPrompts', []),
          readLocal<Record<string, number>>('promptUsage', {}),
          readLocal<string[]>('disabledPrompts', []),
        ]);

        const settings = { ...DEFAULT_SETTINGS, ...storedSettings };
        const normalizedPrompts = Array.isArray(userPrompts)
          ? userPrompts.map((prompt) => ({ ...prompt, enabled: prompt.enabled !== false }))
          : [];

        setLanguage(resolveLanguage(settings.language));
        set({
          settings,
          userPrompts: normalizedPrompts,
          usage: usage ?? {},
          disabledPrompts: Array.isArray(disabledPrompts) ? disabledPrompts : [],
          ready: true,
        });
      } catch {
        set({ ready: true });
      }
    })();

    return initPromise;
  },

  saveSettings: (settings) => {
    setLanguage(resolveLanguage(settings.language));
    set({ settings });
    persistSettings(settings);
  },

  updateSettings: (patch) => {
    const next = { ...get().settings, ...patch };
    setLanguage(resolveLanguage(next.language));
    set({ settings: next });
    persistSettings(next);
  },

  upsertPrompt: (prompt) => {
    const list = get().userPrompts;
    const exists = list.some((item) => item.id === prompt.id);
    const next = exists
      ? list.map((item) => (item.id === prompt.id ? prompt : item))
      : [...list, prompt];
    set({ userPrompts: next });
    void writeLocal('userPrompts', next);
  },

  deletePrompt: (id) => {
    const next = get().userPrompts.filter((prompt) => prompt.id !== id);
    set({ userPrompts: next });
    void writeLocal('userPrompts', next);
  },

  bumpUsage: (id) => {
    const next = { ...get().usage, [id]: (get().usage[id] ?? 0) + 1 };
    set({ usage: next });
    void writeLocal('promptUsage', next);
  },

  togglePrompt: (prompt) => {
    if (prompt.source === 'user') {
      const next = get().userPrompts.map((item) =>
        item.id === prompt.id
          ? { ...item, enabled: !item.enabled, updatedAt: Date.now() }
          : item,
      );
      set({ userPrompts: next });
      void writeLocal('userPrompts', next);
      return;
    }

    const current = get().disabledPrompts;
    const next = current.includes(prompt.id)
      ? current.filter((item) => item !== prompt.id)
      : [...current, prompt.id];
    set({ disabledPrompts: next });
    void writeLocal('disabledPrompts', next);
  },
}));
