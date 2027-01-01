import { defineConfig, devices } from '@playwright/test';

// Task Tracker: adresa publică sau copia locală (BASE_URL)
const TASK_TRACKER_URL =
  process.env.BASE_URL ?? 'https://tasktracker.qualiadept.eu';
const RULARE_LOCALA = /localhost|127\.0\.0\.1/.test(TASK_TRACKER_URL);

// Comun proiectelor care deschid Task Tracker
const TRACKER = { baseURL: TASK_TRACKER_URL, testIdAttribute: 'data-testid' };

export default defineConfig({
  testDir: './tests',
  timeout: 30_000,
  expect: { timeout: 5_000 },
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  // Pe CI un test picat mai primește 2 încercări; local vezi eșecul imediat
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : undefined,
  reporter: [['list'], ['html', { open: 'never' }]],
  use: {
    actionTimeout: 10_000,
    // Dovezi doar când e nevoie: aceleași valori ca tema M17
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
  },
  // Copia locală v1.4 pornește doar când BASE_URL e localhost
  webServer: RULARE_LOCALA
    ? {
        command: 'npx serve task-tracker -l 3000',
        url: 'http://localhost:3000',
        reuseExistingServer: !process.env.CI,
      }
    : undefined,
  projects: [
    // Suita A: Task Tracker pe cele trei motoare
    {
      name: 'task-tracker-chromium',
      testDir: './tests/task-tracker',
      use: { ...devices['Desktop Chrome'], ...TRACKER },
    },
    {
      name: 'task-tracker-firefox',
      testDir: './tests/task-tracker',
      use: { ...devices['Desktop Firefox'], ...TRACKER },
    },
    {
      name: 'task-tracker-webkit',
      testDir: './tests/task-tracker',
      use: { ...devices['Desktop Safari'], ...TRACKER },
    },
    // Exemplele capitolelor 1–5 și 7, doar în Chromium
    {
      name: 's17-exemple',
      testDir: './tests/s17',
      use: { ...devices['Desktop Chrome'], ...TRACKER },
    },
    // Eșecuri intenționate, pentru raport și Trace Viewer: doar la cerere
    {
      name: 's17-esecuri',
      testDir: './tests/s17-esecuri',
      use: { ...devices['Desktop Chrome'], ...TRACKER },
      default: false,
    },
    // Suita B: UI Testing Playground (site public)
    {
      name: 'playground',
      testDir: './tests/playground',
      use: {
        ...devices['Desktop Chrome'],
        baseURL: 'http://uitestingplayground.com',
      },
    },
    // Tema M17: rulează doar cu --project=tema
    {
      name: 'tema',
      testDir: './tests/tema',
      use: { ...devices['Desktop Chrome'], ...TRACKER },
      default: false,
    },
  ],
});
