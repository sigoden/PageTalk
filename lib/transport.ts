import { createOpenAICompatible } from '@ai-sdk/openai-compatible';
import { convertToModelMessages, streamText, type ChatTransport } from 'ai';
import { SYSTEM_PROMPT } from './defaults';
import { t } from './i18n';
import { isLocalEndpoint } from './provider';
import type { Attachment, ChatMessage, Settings } from './types';

const YAML_RESERVED = /^(?:true|false|null|yes|no|on|off|~)$/i;
const YAML_NUMERIC = /^[+-]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?$/i;

function yamlScalar(value: string): string {
  const text = value.trim();
  const needsQuotes =
    text.length === 0 ||
    text !== value ||
    YAML_RESERVED.test(text) ||
    YAML_NUMERIC.test(text) ||
    /^[-?:,\[\]{}#&*!|>'"%@`]/.test(text) ||
    /: |\s#|[\n\r\t]/.test(text);

  return needsQuotes ? JSON.stringify(text) : text;
}

function buildContextBlock(attachment: Attachment): string {
  return [
    '---',
    `kind: ${attachment.kind}`,
    `title: ${yamlScalar(attachment.title ?? '')}`,
    `url: ${yamlScalar(attachment.url ?? '')}`,
    '---',
    '',
    attachment.text,
  ].join('\n');
}

export function createChatTransport(
  getSettings: () => Settings,
  getAttachment: (id: string) => Attachment | undefined,
): ChatTransport<ChatMessage> {
  return {
    async sendMessages({ messages, abortSignal }) {
      const settings = getSettings();
      if (!settings.apiKey && !isLocalEndpoint(settings.baseURL)) {
        throw new Error(t('errors.missingApiKey'));
      }
      if (!settings.modelId) {
        throw new Error(t('errors.missingModelId'));
      }

      const enriched = messages.map((message) => {
        if (message.role !== 'user') return message;
        const refs = message.metadata?.attachments ?? [];
        if (refs.length === 0) return message;

        const blocks = refs
          .map((ref) => getAttachment(ref.id))
          .filter((attachment): attachment is Attachment => Boolean(attachment))
          .map(buildContextBlock);

        if (blocks.length === 0) return message;

        return {
          ...message,
          parts: [
            ...message.parts,
            { type: 'text' as const, text: `\n\n${blocks.join('\n\n')}` },
          ],
        };
      });

      const provider = createOpenAICompatible({
        name: settings.providerId,
        baseURL: settings.baseURL.replace(/\/+$/, ''),
        apiKey: settings.apiKey || undefined,
      });

      const result = streamText({
        model: provider(settings.modelId),
        system: SYSTEM_PROMPT,
        messages: convertToModelMessages(enriched),
        temperature: settings.temperature,
        abortSignal,
      });

      return result.toUIMessageStream();
    },
    async reconnectToStream() {
      return null;
    },
  };
}
