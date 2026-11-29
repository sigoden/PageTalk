import { defineConfig } from 'wxt';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  modules: ['@wxt-dev/module-react'],
  manifest: {
    name: 'PageTalk',
    description:
      "Turn the page you're reading into AI context. Click a prompt to summarize, explain, or translate it — right in your side panel.",
    permissions: ['storage', 'tabs', 'scripting'],
    host_permissions: ['<all_urls>'],
    icons: {
      16: 'icon/16.png',
      32: 'icon/32.png',
      48: 'icon/48.png',
      128: 'icon/128.png',
    },
    action: {
      default_title: 'PageTalk',
    },
  },
  vite: () => ({
    plugins: [tailwindcss()],
    build: {
      // The side panel bundle (AI SDK + React) is ~800 kB; keep the limit above it.
      chunkSizeWarningLimit: 1024,
    },
  }),
});
