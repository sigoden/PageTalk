import { createServer } from 'node:http';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { chromium } from 'playwright-core';

const extensionPath = path.resolve('.output/chrome-mv3');
const headed = process.env.HEADED === '1';

// Keep in sync with lib/prompts/locales/en.ts.
const BUILTIN_PROMPT_COUNT = 4;

let lastChatBody = null;
let server;

function startMockServer() {
  return new Promise((resolve) => {
    server = createServer((request, response) => {
      if (request.url === '/article' && request.method === 'GET') {
        response.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
        response.end(`<!doctype html>
<html lang="en">
  <head><title>Test Article</title></head>
  <body>
    <article>
      <h1>Test Article</h1>
      <p>Alpha paragraph explains the main idea of this test article. It contains enough words for the readability extractor to treat it as the main content of the page, rather than navigation or boilerplate.</p>
      <p>Beta paragraph adds supporting detail about how the extraction pipeline converts HTML into Markdown. The generated Markdown should keep headings and paragraphs.</p>
      <p>Gamma paragraph closes the article with a short conclusion. The model should receive this text inside a page context block when the page attachment is enabled.</p>
    </article>
  </body>
</html>`);
        return;
      }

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
          lastChatBody = JSON.parse(raw);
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
              choices: [
                { index: 0, delta: { content: '**Mock answer.**' }, finish_reason: null },
              ],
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

    server.listen(0, '127.0.0.1', () => {
      const { port } = server.address();
      const origin = `http://127.0.0.1:${port}`;
      resolve({ baseURL: `${origin}/v1`, siteURL: origin });
    });
  });
}

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

async function main() {
  const { baseURL, siteURL } = await startMockServer();
  const userDataDir = await mkdtemp(path.join(tmpdir(), 'pagetalk-smoke-'));

  const context = await chromium.launchPersistentContext(userDataDir, {
    ...(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : {}),
    headless: !headed,
    locale: 'en-US',
    args: [
      `--disable-extensions-except=${extensionPath}`,
      `--load-extension=${extensionPath}`,
      '--disable-features=DisableLoadExtensionCommandLineSwitch',
      '--no-first-run',
      '--no-default-browser-check',
    ],
  });

  try {
    let [worker] = context.serviceWorkers();
    if (!worker) {
      worker = await context.waitForEvent('serviceworker', { timeout: 20000 });
    }
    const extensionId = new URL(worker.url()).host;
    console.log(`extension id: ${extensionId}`);

    // The global panel must stay disabled so tabs opt in one by one.
    const panelDeadline = Date.now() + 5000;
    let panelOptions = await worker.evaluate(() => chrome.sidePanel.getOptions({}));
    while (panelOptions.enabled !== false && Date.now() < panelDeadline) {
      await new Promise((resolve) => setTimeout(resolve, 100));
      panelOptions = await worker.evaluate(() => chrome.sidePanel.getOptions({}));
    }
    assert(panelOptions.enabled === false, 'global side panel should be disabled');
    console.log('per-tab side panel passed');

    const page = await context.newPage();
    page.on('pageerror', (error) => console.error('[pageerror]', error.message));
    page.on('console', (message) => {
      if (message.type() === 'error') {
        console.error('[console]', message.text());
      }
    });

    await page.goto(`chrome-extension://${extensionId}/sidepanel.html`);
    await page.setViewportSize({ width: 380, height: 800 });

    await page.getByText('Get started').waitFor({ timeout: 15000 });
    assert(
      await page.getByText('Turn the current page into conversation context').isVisible(),
      'onboarding missing',
    );

    await page.fill('#pt-base-url', baseURL);
    await page.fill('#pt-api-key', 'test-key');
    await page.getByRole('button', { name: 'Fetch models' }).click();
    await page.getByText('Connected. Available models: 1.').waitFor({ timeout: 10000 });
    assert(
      (await page.inputValue('#pt-model')) === 'mock-model',
      'model list did not populate the model id',
    );
    await page.getByRole('button', { name: 'Get started' }).click();

    const composer = page.locator('textarea.composer-textarea');
    await composer.waitFor({ timeout: 10000 });
    await page.getByText('Welcome to PageTalk').waitFor({ timeout: 5000 });
    assert(
      (await page.locator('[data-prompt-badge]').count()) === BUILTIN_PROMPT_COUNT,
      'welcome page should show the built-in prompts',
    );
    console.log('onboarding passed');

    await page.locator('[data-prompt-badge]', { hasText: 'Summarize' }).click();
    await page.getByText('Mock answer.').first().waitFor({ timeout: 15000 });
    assert(
      await page.locator('strong', { hasText: 'Mock answer.' }).first().isVisible(),
      'markdown was not rendered',
    );
    assert(lastChatBody, 'no chat request captured');
    const bodyText = JSON.stringify(lastChatBody);
    assert(
      bodyText.includes('Please provide a concise summary of the following web content'),
      'prompt text not sent to model',
    );
    console.log('welcome prompt send passed');

    await page.getByTitle('Prompt library', { exact: true }).click();
    await page.getByText('Summarize').first().waitFor({ timeout: 5000 });
    await page.getByRole('button', { name: 'New', exact: true }).click();
    await page.fill('#pt-name', '测试提示');
    await page.fill('#pt-body', '这是一个测试 Prompt');
    await page.getByRole('button', { name: 'Save', exact: true }).first().click();
    await page.getByText('测试提示').first().waitFor({ timeout: 5000 });
    console.log('prompt creation passed');

    await page
      .locator('div.group', { hasText: '测试提示' })
      .first()
      .getByTitle('Edit')
      .click();
    await page.fill('#pt-name', '测试提示 2');
    await page.getByRole('button', { name: 'Save', exact: true }).first().click();
    await page.getByText('测试提示 2').first().waitFor({ timeout: 5000 });
    console.log('prompt edit passed');

    await page.getByRole('button', { name: 'New', exact: true }).click();
    await page.fill('#pt-name', '待删除');
    await page.fill('#pt-body', '删除我');
    await page.getByRole('button', { name: 'Save', exact: true }).first().click();
    await page.getByText('待删除').first().waitFor({ timeout: 5000 });

    page.once('dialog', (dialog) => {
      void dialog.accept();
    });
    await page
      .locator('div.group', { hasText: '待删除' })
      .first()
      .getByTitle('Delete')
      .click();
    await page.getByText('待删除').first().waitFor({ state: 'detached', timeout: 5000 });
    console.log('prompt delete passed');

    await page
      .locator('div.group', { hasText: 'Summarize' })
      .first()
      .getByTitle('Disable prompt')
      .click();
    await page.getByTitle('Close').click();

    page.once('dialog', (dialog) => {
      void dialog.accept();
    });
    await page.getByTitle('New chat').click();
    await page.getByText('Welcome to PageTalk').waitFor({ timeout: 5000 });
    assert(
      (await page.locator('[data-prompt-badge]', { hasText: 'Summarize' }).count()) === 0,
      'disabled prompt should be hidden from the welcome page',
    );

    await page.getByTitle('Prompt library', { exact: true }).click();
    await page
      .locator('div.group', { hasText: 'Summarize' })
      .first()
      .getByTitle('Enable prompt')
      .click();
    await page.getByTitle('Close').click();
    await page
      .locator('[data-prompt-badge]', { hasText: 'Summarize' })
      .waitFor({ timeout: 5000 });
    console.log('prompt toggle passed');

    await page.getByTitle('Prompt library', { exact: true }).click();
    await page.getByRole('button', { name: 'New', exact: true }).click();
    await page.fill('#pt-name', '额外一');
    await page.fill('#pt-body', '额外一正文');
    await page.getByRole('button', { name: 'Save', exact: true }).first().click();
    await page.getByText('额外一').first().waitFor({ timeout: 5000 });

    await page.getByRole('button', { name: 'New', exact: true }).click();
    await page.fill('#pt-name', '额外二');
    await page.fill('#pt-body', '额外二正文');
    await page.getByRole('button', { name: 'Save', exact: true }).first().click();
    await page.getByText('额外二').first().waitFor({ timeout: 5000 });
    await page.getByTitle('Close').click();

    // 4 built-in + 3 user prompts = 7, below WELCOME_PROMPT_LIMIT, so the
    // welcome page shows every active prompt.
    assert(
      (await page.locator('[data-prompt-badge]').count()) === BUILTIN_PROMPT_COUNT + 3,
      'welcome page should show all active prompts',
    );
    console.log('welcome prompt expansion passed');

    await page.getByTitle('Settings').click();
    await page.getByText('Page limit (characters)').waitFor({ timeout: 5000 });
    await page.getByTitle('Close').click();
    console.log('settings drawer passed');

    // Switch to Chinese and back to verify runtime language changes.
    await page.getByTitle('Settings').click();
    await page.selectOption('#pt-language', 'zh');
    await page.getByRole('button', { name: 'Save settings' }).click();
    await page.getByText('欢迎使用 PageTalk').waitFor({ timeout: 5000 });
    await page.getByTitle('设置').click();
    await page.getByText('页面上限（字符）').waitFor({ timeout: 5000 });
    await page.selectOption('#pt-language', 'en');
    await page.getByRole('button', { name: '保存设置' }).click();
    await page.getByText('Welcome to PageTalk').waitFor({ timeout: 5000 });
    await page.getByTitle('Settings').click();
    await page.getByText('Page limit (characters)').waitFor({ timeout: 5000 });
    await page.getByTitle('Close').click();
    console.log('language switch passed');

    await page.reload();
    await page.getByTitle('Prompt library', { exact: true }).click();
    await page.getByText('测试提示 2').first().waitFor({ timeout: 10000 });
    console.log('prompt persistence passed');

    // Phase 2: real page extraction and session lifecycle. The side panel is opened
    // as a normal tab here, so tabs.query is patched to report the content tab.
    const contentPage = await context.newPage();
    await contentPage.goto(`${siteURL}/article`);

    const panel2 = await context.newPage();
    await panel2.addInitScript(() => {
      const originalQuery = chrome.tabs.query.bind(chrome.tabs);
      chrome.tabs.query = (queryInfo, callback) => {
        const result = originalQuery(queryInfo).then(async (tabs) => {
          if (queryInfo && queryInfo.active) {
            const all = await originalQuery({ currentWindow: true });
            const content = all.find(
              (tab) => tab.url && tab.url.startsWith('http://127.0.0.1:'),
            );
            if (content) return [content];
          }
          return tabs;
        });
        if (callback) {
          void result.then(callback);
          return undefined;
        }
        return result;
      };
    });
    await panel2.goto(`chrome-extension://${extensionId}/sidepanel.html`);
    await panel2.setViewportSize({ width: 380, height: 800 });

    const composer2 = panel2.locator('textarea.composer-textarea');
    await composer2.waitFor({ timeout: 10000 });
    await panel2.getByText('Test Article').first().waitFor({ timeout: 10000 });
    assert(
      await panel2.getByText('Attached').first().isVisible(),
      'page should be attached',
    );
    console.log('page extraction passed');

    await contentPage.evaluate(() => {
      const paragraphs = Array.from(document.querySelectorAll('p'));
      const target = paragraphs[1];
      if (!target) throw new Error('missing second paragraph');
      const range = document.createRange();
      range.selectNodeContents(target);
      const selection = window.getSelection();
      if (!selection) throw new Error('no selection object');
      selection.removeAllRanges();
      selection.addRange(range);
    });

    await panel2.getByTitle('Attach only the selected text instead of the full page').click();
    await panel2.getByText(/Selection only/).first().waitFor({ timeout: 5000 });
    console.log('selection attachment passed');

    lastChatBody = null;
    await composer2.fill('What is this page about?');
    await composer2.press('Enter');
    await panel2.getByText('Mock answer.').first().waitFor({ timeout: 15000 });

    const selectionOnlyBody = JSON.stringify(lastChatBody);
    assert(selectionOnlyBody.includes('kind: selection'), 'selection missing from request');
    assert(
      selectionOnlyBody.includes('Beta paragraph'),
      'selection text missing from request',
    );
    assert(
      !selectionOnlyBody.includes('Alpha paragraph'),
      'page text should not be sent when only a selection is attached',
    );
    console.log('selection-only injection passed');

    lastChatBody = null;
    await composer2.fill('Now summarize the whole page.');
    await composer2.press('Enter');
    await panel2.getByText('Mock answer.').nth(1).waitFor({ timeout: 15000 });

    const pageBody = JSON.stringify(lastChatBody);
    assert(pageBody.includes('title: Test Article'), 'page metadata missing from request');
    assert(pageBody.includes('Alpha paragraph'), 'page text missing from request');
    console.log('page context injection passed');

    await panel2.reload();
    await panel2.getByText('Mock answer.').first().waitFor({ timeout: 15000 });
    assert(
      await panel2.getByText('Attached').first().isVisible(),
      'page should still be attached',
    );
    console.log('panel reopen restore passed');

    await contentPage.reload();
    await panel2.getByText('Test Article').first().waitFor({ timeout: 15000 });
    await panel2.waitForTimeout(1200);
    assert(
      (await panel2.getByText('Mock answer.').count()) === 0,
      'conversation should clear when the page reloads',
    );
    console.log('page reload clears conversation');

    console.log('SMOKE PASSED');
  } finally {
    await context.close();
    await new Promise((resolve) => server.close(resolve));
    await rm(userDataDir, { recursive: true, force: true });
  }
}

main().catch((error) => {
  console.error('SMOKE FAILED');
  console.error(error);
  process.exitCode = 1;
});
