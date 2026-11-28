import { createServer, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { setLanguage } from '../i18n';
import { createChatTransport } from '../transport';
import type { Attachment, ChatMessage, Settings } from '../types';

const settings: Settings = {
  providerId: 'custom',
  baseURL: '',
  modelId: 'mock-model',
  apiKey: 'test-key',
  persistKey: false,
  temperature: 0,
  autoRead: true,
  maxContextChars: 24000,
  excludedHosts: [],
  clickToSend: false,
  onboardingDone: true,
  language: 'en',
};

const attachments: Record<string, Attachment> = {
  'page-1': {
    id: 'page-1',
    kind: 'page',
    label: 'Page content',
    chars: 14,
    text: 'PAGE BODY TEXT',
    truncated: false,
    url: 'https://example.com/post',
    title: 'Example post',
  },
  'selection-1': {
    id: 'selection-1',
    kind: 'selection',
    label: 'Selected text',
    chars: 13,
    text: 'SELECTED TEXT',
    truncated: false,
    url: 'https://example.com/post',
    title: 'Example post',
  },
};

let server: Server;
let requestBody: Record<string, unknown> | null = null;

beforeAll(async () => {
  setLanguage('en');
  server = createServer((request, response) => {
    if (request.url === '/v1/models' && request.method === 'GET') {
      response.writeHead(200, { 'Content-Type': 'application/json' });
      response.end(JSON.stringify({ data: [{ id: 'mock-model' }] }));
      return;
    }

    if (request.url === '/v1/chat/completions' && request.method === 'POST') {
      let raw = '';
      request.on('data', (chunk) => {
        raw += chunk;
      });
      request.on('end', () => {
        requestBody = JSON.parse(raw) as Record<string, unknown>;
        response.writeHead(200, {
          'Content-Type': 'text/event-stream',
          'Cache-Control': 'no-cache',
          Connection: 'keep-alive',
        });

        const chunks = [
          {
            id: 'chunk-1',
            object: 'chat.completion.chunk',
            created: 0,
            model: 'mock-model',
            choices: [
              { index: 0, delta: { role: 'assistant', content: '' }, finish_reason: null },
            ],
          },
          {
            id: 'chunk-1',
            object: 'chat.completion.chunk',
            created: 0,
            model: 'mock-model',
            choices: [{ index: 0, delta: { content: 'Mock answer.' }, finish_reason: null }],
          },
          {
            id: 'chunk-1',
            object: 'chat.completion.chunk',
            created: 0,
            model: 'mock-model',
            choices: [{ index: 0, delta: {}, finish_reason: 'stop' }],
          },
        ];

        for (const chunk of chunks) {
          response.write(`data: ${JSON.stringify(chunk)}\n\n`);
        }
        response.write('data: [DONE]\n\n');
        response.end();
      });
      return;
    }

    response.writeHead(404).end();
  });

  await new Promise<void>((resolve) => {
    server.listen(0, '127.0.0.1', resolve);
  });

  const { port } = server.address() as AddressInfo;
  settings.baseURL = `http://127.0.0.1:${port}/v1`;
});

afterAll(async () => {
  await new Promise<void>((resolve, reject) => {
    server.close((error) => (error ? reject(error) : resolve()));
  });
});

function userMessage(refIds: string[]): ChatMessage {
  const refs = refIds.map((id) => {
    const attachment = attachments[id]!;
    return {
      id,
      kind: attachment.kind,
      label: attachment.label,
      chars: attachment.chars,
    };
  });

  return {
    id: 'user-1',
    role: 'user',
    parts: [{ type: 'text', text: 'Summarize this page.' }],
    metadata: refs.length > 0 ? { attachments: refs } : undefined,
  };
}

function serializeBody(): string {
  return JSON.stringify(requestBody);
}

describe('createChatTransport', () => {
  it('injects page context into the model request and streams the answer', async () => {
    const transport = createChatTransport(
      () => settings,
      (id) => attachments[id],
    );

    const stream = await transport.sendMessages({
      trigger: 'submit-message',
      chatId: 'chat-1',
      messageId: undefined,
      messages: [userMessage(['page-1'])],
      abortSignal: undefined,
    });

    const chunks: unknown[] = [];
    for await (const chunk of stream) {
      chunks.push(chunk);
    }

    const serializedChunks = JSON.stringify(chunks);
    expect(serializedChunks).toContain('Mock answer.');

    const body = serializeBody();
    expect(body).toContain('PAGE BODY TEXT');
    expect(body).toContain('kind: page');
    expect(body).toContain('title: Example post');
    expect(body).toContain('url: https://example.com/post');
    expect(body).not.toContain('kind: selection');
    expect(body).not.toContain('<page_context>');
  });

  it('quotes front matter values that are ambiguous in YAML', async () => {
    requestBody = null;

    const tricky: Attachment = {
      ...attachments['page-1']!,
      title: 'True: #1',
    };
    const transport = createChatTransport(
      () => settings,
      (id) => (id === 'page-1' ? tricky : undefined),
    );

    const stream = await transport.sendMessages({
      trigger: 'submit-message',
      chatId: 'chat-quoted',
      messageId: undefined,
      messages: [userMessage(['page-1'])],
      abortSignal: undefined,
    });

    for await (const _chunk of stream) {
      // Drain the stream so the request completes.
    }

    expect(serializeBody()).toContain('title: \\"True: #1\\"');
  });

  it('sends the selection as an attachment body', async () => {
    requestBody = null;

    const transport = createChatTransport(
      () => settings,
      (id) => attachments[id],
    );

    const stream = await transport.sendMessages({
      trigger: 'submit-message',
      chatId: 'chat-selection',
      messageId: undefined,
      messages: [userMessage(['selection-1'])],
      abortSignal: undefined,
    });

    for await (const _chunk of stream) {
      // Drain the stream so the request completes.
    }

    const body = serializeBody();
    expect(body).toContain('kind: selection');
    expect(body).toContain('title: Example post');
    expect(body).toContain('url: https://example.com/post');
    expect(body).toContain('SELECTED TEXT');
    expect(body).not.toContain('PAGE BODY TEXT');
    expect(body).not.toContain('<selected_text>');
  });

  it('does not inject page context when no attachment is referenced', async () => {
    requestBody = null;

    const transport = createChatTransport(
      () => settings,
      (id) => attachments[id],
    );

    const stream = await transport.sendMessages({
      trigger: 'submit-message',
      chatId: 'chat-2',
      messageId: undefined,
      messages: [userMessage([])],
      abortSignal: undefined,
    });

    for await (const _chunk of stream) {
      // Drain the stream so the request completes.
    }

    const body = serializeBody();
    expect(body).not.toContain('PAGE BODY TEXT');
    expect(body).not.toContain('title: Example post');
    expect(body).not.toContain('https://example.com/post');
  });

  it('fails clearly when the API key is missing for a remote endpoint', async () => {
    const transport = createChatTransport(
      () => ({ ...settings, baseURL: 'https://api.example.com/v1', apiKey: '' }),
      () => undefined,
    );

    await expect(
      transport.sendMessages({
        trigger: 'submit-message',
        chatId: 'chat-3',
        messageId: undefined,
        messages: [userMessage([])],
        abortSignal: undefined,
      }),
    ).rejects.toThrow('Missing API key');
  });
});
