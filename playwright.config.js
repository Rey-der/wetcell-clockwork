// Browser tests run against the local static server. By default the installed Microsoft Edge is used, so no
// browser download is needed; set CW_BROWSER_CHANNEL (for example to "chromium") to use another one.
import {defineConfig} from '@playwright/test';

const channel = process.env.CW_BROWSER_CHANNEL ?? 'msedge';

export default defineConfig({
  testDir: 'tests/browser',
  fullyParallel: false,
  workers: 1,
  reporter: [['list']],
  timeout: 60_000,
  use: {
    baseURL: 'http://127.0.0.1:4173',
    channel: channel === 'chromium' ? undefined : channel,
    viewport: {width: 1280, height: 800},
    deviceScaleFactor: 1,
  },
  webServer: {
    command: 'node tools/serve.mjs 4173',
    url: 'http://127.0.0.1:4173/cockpit/logic.js',
    reuseExistingServer: true,
    timeout: 20_000,
  },
});
