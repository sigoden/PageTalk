import type { UIMessage } from 'ai';

export type ProviderId = 'openai' | 'deepseek' | 'openrouter' | 'custom';

export type Language = 'en' | 'zh';

export type LanguagePreference = Language | 'auto';

export type Settings = {
  providerId: ProviderId;
  baseURL: string;
  modelId: string;
  apiKey: string;
  /** When false the key is only kept in memory and never written to disk. */
  persistKey: boolean;
  temperature: number;
  autoRead: boolean;
  maxContextChars: number;
  excludedHosts: string[];
  clickToSend: boolean;
  onboardingDone: boolean;
  language: LanguagePreference;
};

export type AttachmentKind = 'page' | 'selection';

export type PromptSource = 'builtin' | 'user';

export type Prompt = {
  id: string;
  libraryId: string;
  name: string;
  icon: string;
  description: string;
  body: string;
  source: PromptSource;
  createdAt: number;
  updatedAt: number;
};

export type Library = {
  id: string;
  name: string;
  description: string;
  source: PromptSource;
};

export type AttachmentRef = {
  id: string;
  kind: AttachmentKind;
  label: string;
  chars: number;
  url?: string;
  title?: string;
};

export type Attachment = AttachmentRef & {
  text: string;
  truncated: boolean;
};

export type MessageMetadata = {
  attachments?: AttachmentRef[];
};

export type ChatMessage = UIMessage<MessageMetadata>;

export type PageInfo = {
  docId: string;
  url: string;
  title: string;
};

export type ExtractedPage = PageInfo & {
  markdown: string;
  selection: string;
  byline?: string;
  excerpt?: string;
};

export type LoadedPage = PageInfo & {
  markdown: string;
  chars: number;
  originalChars: number;
  truncated: boolean;
  selection: string;
};

export type StoredSession = {
  tabId: number;
  docId: string;
  url: string;
  pageTitle: string;
  messages: ChatMessage[];
  attachments: Record<string, Attachment>;
  draft: string;
  contextVersion: number;
  sentContextVersion: number;
  updatedAt: number;
};

export type TruncateResult = {
  text: string;
  truncated: boolean;
  originalChars: number;
};
