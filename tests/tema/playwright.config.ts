// Sesiunea 17 – Raportare & Debugging: configurația proiectului tău (playwright.config.ts).
// Platforma verifică acest fișier doar static; testele rulează cu configurația platformei.
// Completează TODO-urile 1–5. Șterge toate TODO-urile înainte de Submit!

// TODO 1: importă defineConfig și devices din '@playwright/test' și exportă configurația cu defineConfig({ ... })
export default {
  testDir: './tests',
  // TODO 2: retry-uri doar pe CI (2), local 0 – folosește variabila de mediu CI
  retries: 0,
  // TODO 5: un reporter pentru consolă + raportul HTML, care nu se deschide singur
  reporter: 'html',
  use: {
    baseURL: 'https://tasktracker.qualiadept.eu',
    testIdAttribute: 'data-testid',
    // TODO 3: trace înregistrat doar la prima reîncercare
    // TODO 4: captură de ecran doar la eșec, video păstrat doar la eșec
  },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
};
