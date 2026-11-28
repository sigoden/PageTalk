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
  disabledLibraries: string[];
  init: () => Promise<void>;
  saveSettings: (settings: Settings) => void;
  updateSettings: (patch: Partial<Settings>) => void;
  upsertPrompt: (prompt: Prompt) => void;
  deletePrompt: (id: string) => void;
  bumpUsage: (id: string) => void;
  toggleLibrary: (id: string) => void;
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
  disabledLibraries: [],

  init: () => {
    if (initPromise) return initPromise;

    initPromise = (async () => {
      try {
        const [storedSettings, userPrompts, usage, disabledLibraries] = await Promise.all([
          readLocal<Settings>('settings', DEFAULT_SETTINGS),
          readLocal<Prompt[]>('userPrompts', []),
          readLocal<Record<string, number>>('promptUsage', {}),
          readLocal<string[]>('disabledLibraries', []),
        ]);

        const settings = { ...DEFAULT_SETTINGS, ...storedSettings };

        setLanguage(resolveLanguage(settings.language));
        set({
          settings,
          userPrompts: Array.isArray(userPrompts) ? userPrompts : [],
          usage: usage ?? {},
          disabledLibraries: Array.isArray(disabledLibraries) ? disabledLibraries : [],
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

  toggleLibrary: (id) => {
    const current = get().disabledLibraries;
    const next = current.includes(id)
      ? current.filter((item) => item !== id)
      : [...current, id];
    set({ disabledLibraries: next });
    void writeLocal('disabledLibraries', next);
  },
}));
