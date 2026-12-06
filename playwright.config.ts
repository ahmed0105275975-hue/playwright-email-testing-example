import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './tests',
  timeout: 90_000, // leave room for real emails to arrive
  use: {
    // Point this at your own app, e.g. APP_URL=http://localhost:3000 npx playwright test
    baseURL: process.env.APP_URL,
  },
});
