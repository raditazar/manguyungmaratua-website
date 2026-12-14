import 'dotenv/config'
import { defineConfig, devices } from '@playwright/test'

const ci = !!process.env.CI

export default defineConfig({
  testDir: './tests/e2e',
  globalSetup: './tests/e2e/global-setup.ts',
  globalTeardown: './tests/e2e/global-teardown.ts',
  // FPS SwiftShader di runner CI acak, jadi uji 3D hanya dijalankan di lokal.
  grepInvert: ci ? /@3d/ : undefined,
  forbidOnly: ci,
  retries: ci ? 2 : 0,
  workers: ci ? 1 : undefined,
  reporter: 'html',
  use: {
    baseURL: 'http://localhost:3000',
    trace: 'on-first-retry',
  },
  projects: [
    { name: 'hp', use: { ...devices['Pixel 7'], viewport: { width: 375, height: 812 } } },
    {
      name: 'desktop',
      use: { ...devices['Desktop Chrome'], viewport: { width: 1440, height: 900 } },
    },
  ],
  webServer: {
    command: ci ? 'pnpm start' : 'pnpm dev',
    reuseExistingServer: !ci,
    url: 'http://localhost:3000',
    timeout: 180_000,
  },
})
